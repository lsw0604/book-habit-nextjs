import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { diffOperations, pullContract, stableStringify } from "./contract-pull.mjs";

describe("stableStringify", () => {
  it("키 순서가 달라도 결과가 같다", () => {
    expect(stableStringify({ b: 1, a: { d: 1, c: 2 } })).toBe(
      stableStringify({ a: { c: 2, d: 1 }, b: 1 }),
    );
  });

  it("배열 순서는 유지하고 배열 안 객체의 키는 정렬한다", () => {
    const text = stableStringify({ required: ["b", "a"], list: [{ b: 1, a: 2 }] });

    expect(JSON.parse(text)).toEqual({
      required: ["b", "a"],
      list: [{ a: 2, b: 1 }],
    });
    expect(text.indexOf('"a": 2')).toBeLessThan(text.indexOf('"b": 1'));
  });

  it("2칸 들여쓰고 줄바꿈으로 끝난다", () => {
    expect(stableStringify({ a: null })).toBe('{\n  "a": null\n}\n');
  });
});

describe("diffOperations", () => {
  it("명세와 매핑표의 차이를 찾는다", () => {
    const spec = { paths: { "/api/a": { get: {} }, "/api/b": { post: {} } } };
    const markdown =
      "| GET | `/api/a?x=` | 2 | - |\n| DELETE | `/api/c` | 1 | - |";

    expect(diffOperations(spec, markdown)).toEqual({
      onlyInSpec: ["POST /api/b"],
      onlyInMapping: ["DELETE /api/c"],
    });
  });

  it("경로에 함께 적힌 parameters는 오퍼레이션으로 세지 않는다", () => {
    const spec = { paths: { "/api/a": { parameters: [], get: {} } } };

    expect(diffOperations(spec, "| GET | `/api/a` | 2 | - |")).toEqual({
      onlyInSpec: [],
      onlyInMapping: [],
    });
  });
});

describe("pullContract", () => {
  const SPEC = { paths: { "/api/a": { get: {} } } };
  let dir: string;
  let outFile: string;

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "contract-"));
    outFile = join(dir, "nested", "openapi.json");
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    rmSync(dir, { recursive: true, force: true });
  });

  it("폴더가 없어도 만들어 저장한다", async () => {
    vi.stubGlobal("fetch", async () => Response.json(SPEC));

    await pullContract("http://example.test", outFile);

    expect(readFileSync(outFile, "utf8")).toBe(stableStringify(SPEC));
  });

  it.each([
    ["연결하지 못하면", () => Promise.reject(new TypeError("fetch failed"))],
    ["오류 응답이면", async () => new Response("", { status: 500 })],
    ["명세가 아닌 JSON이면", async () => Response.json({ message: "hi" })],
    ["JSON이 아니면", async () => new Response("<html>")],
  ])("%s 기존 파일을 건드리지 않는다", async (_name, fetchStub) => {
    const existing = join(dir, "openapi.json");
    writeFileSync(existing, "기존 내용");
    vi.stubGlobal("fetch", fetchStub);

    await expect(pullContract("http://example.test", existing)).rejects.toThrow();

    expect(readFileSync(existing, "utf8")).toBe("기존 내용");
  });
});
