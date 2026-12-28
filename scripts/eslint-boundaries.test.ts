import { fileURLToPath } from "node:url";

import { ESLint } from "eslint";
import { describe, expect, it } from "vitest";

const root = fileURLToPath(new URL("..", import.meta.url));
const eslint = new ESLint({ cwd: root });

/** 실제 `eslint.config.mjs`로 검사해 경계 규칙의 오류 문구만 돌려준다. */
async function lintImport(filePath: string, source: string) {
  const [result] = await eslint.lintText(`import "${source}";\n`, {
    filePath: `${root}/${filePath}`,
  });

  return result.messages
    .filter(({ ruleId }) => ruleId === "no-restricted-imports")
    .map(({ message }) => message);
}

describe("경계 규칙", () => {
  it.each([
    ["위 레이어", "src/entities/book/ui/x.tsx", "@/features/login"],
    ["위 레이어(shared)", "src/shared/ui/x.tsx", "@/entities/book"],
    ["위 레이어(views)", "src/views/x.tsx", "@/app/_config"],
    ["옆 슬라이스", "src/features/login/ui/x.tsx", "@/features/register"],
    ["슬라이스 내부", "src/views/x.tsx", "@/entities/book/model/book.model"],
    ["상대 경로 탈출", "src/features/login/ui/x.tsx", "../../register"],
    ["next 직접 import", "src/features/login/ui/x.tsx", "next/link"],
    [
      "허용 목록 파일의 옆 슬라이스",
      "src/features/login/ui/login-form.tsx",
      "@/features/register",
    ],
  ])("%s 참조는 오류다", async (_name, filePath, source) => {
    expect(await lintImport(filePath, source)).toHaveLength(1);
  });

  it.each([
    ["아래 레이어", "src/features/login/ui/x.tsx", "@/entities/book"],
    ["shared 하위 경로", "src/features/login/ui/x.tsx", "@/shared/ui"],
    ["같은 슬라이스", "src/features/login/ui/x.tsx", "../hooks"],
    ["허용 목록의 next", "src/features/login/ui/login-form.tsx", "next/link"],
    ["views의 next", "src/views/x.tsx", "next/link"],
    ["app의 views", "src/app/(main)/x.tsx", "@/views/library-view"],
  ])("%s 참조는 통과한다", async (_name, filePath, source) => {
    expect(await lintImport(filePath, source)).toEqual([]);
  });
});
