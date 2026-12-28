import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { checkSlices } from "./check-slices.mjs";

let srcDir: string;

beforeEach(() => {
  srcDir = mkdtempSync(join(tmpdir(), "check-slices-"));
});

afterEach(() => {
  rmSync(srcDir, { recursive: true, force: true });
});

const write = (path: string, content: string) => {
  const file = join(srcDir, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content);
};

const HOOK = (name: string) =>
  `"use client";\n\nexport const ${name} = () => null;\n`;

describe("checkSlices", () => {
  it("index.ts가 없으면 위반", () => {
    write("features/a/ui/x.tsx", "export const X = 1;\n");

    const violations = checkSlices(srcDir);

    expect(violations).toHaveLength(1);
    expect(violations[0]).toContain("features/a");
    expect(violations[0]).toContain("index.ts");
  });

  it("index.ts에 내보내는 것이 없으면 위반", () => {
    write("widgets/a/index.ts", "// 아직 없음\n");

    const violations = checkSlices(srcDir);

    expect(violations).toHaveLength(1);
    expect(violations[0]).toContain("widgets/a/index.ts");
  });

  it("빈 슬라이스는 위반", () => {
    mkdirSync(join(srcDir, "entities/b"), { recursive: true });

    const violations = checkSlices(srcDir);

    expect(violations).toHaveLength(1);
    expect(violations[0]).toContain("entities/b");
    expect(violations[0]).toContain("빈 폴더");
  });

  it("use client가 없으면 위반", () => {
    write("features/a/index.ts", 'export * from "./hooks";\n');
    write(
      "features/a/hooks/useA.ts",
      'import { useState } from "react";\nexport const useA = () => useState(0);\n',
    );

    const violations = checkSlices(srcDir);

    expect(violations).toHaveLength(1);
    expect(violations[0]).toContain("useA.ts");
    expect(violations[0]).toContain("use client");
  });

  it("파일과 훅 이름이 다르면 위반", () => {
    write("features/a/index.ts", 'export * from "./hooks";\n');
    write("features/a/hooks/useA.ts", HOOK("useB"));

    const violations = checkSlices(srcDir);

    expect(violations).toHaveLength(1);
    expect(violations[0]).toContain("useA.ts");
    expect(violations[0]).toContain("useA를 export");
  });

  it("점으로 시작하는 폴더는 무시", () => {
    write("entities/.omc/state.json", "{}");

    expect(checkSlices(srcDir)).toEqual([]);
  });

  it("정상 슬라이스는 통과", () => {
    write("features/a/index.ts", 'export * from "./hooks";\n');
    write("features/a/hooks/index.ts", 'export * from "./useA";\n');
    write("features/a/hooks/useA.ts", HOOK("useA"));
    write(
      "features/a/hooks/useC.ts",
      '"use client";\nexport function useC<T>(value: T) {\n  return value;\n}\n',
    );
    write("features/a/hooks/useA.test.tsx", "// 훅 규칙을 적용하지 않는다\n");

    expect(checkSlices(srcDir)).toEqual([]);
  });
});
