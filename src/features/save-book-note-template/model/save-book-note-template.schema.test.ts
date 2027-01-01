import { describe, expect, it } from "vitest";

import { saveBookNoteTemplateSchema } from "./save-book-note-template.schema";

const section = (label: string, prompt = "") => ({
  sectionKey: null,
  label,
  prompt,
});

const issues = (name: string, sections = [section("인물")]) =>
  saveBookNoteTemplateSchema
    .safeParse({ name, sections })
    .error?.issues.map(({ path, message }) => [path.join("."), message]);

describe("saveBookNoteTemplateSchema", () => {
  it("이름과 칸 이름은 30자까지 받는다", () => {
    const text = (length: number) => "가".repeat(length);

    expect(issues(text(30), [section(text(30))])).toBeUndefined();
    expect(issues(text(31), [section(text(31))])).toEqual([
      ["name", "30자까지 쓸 수 있어요. 지금 31자예요."],
      ["sections.0.label", "30자까지 쓸 수 있어요. 지금 31자예요."],
    ]);
  });

  // 서버는 UTF-16 길이가 아니라 코드 포인트로 센다.
  it("이모지 하나를 한 글자로 센다", () => {
    expect(issues("👍".repeat(30))).toBeUndefined();
    expect(issues("👍".repeat(31))).toEqual([
      ["name", "30자까지 쓸 수 있어요. 지금 31자예요."],
    ]);
  });

  it("이름이 비었거나 공백뿐이면 막는다", () => {
    expect(issues(" ", [section("인물"), section("  ")])).toEqual([
      ["name", "이름을 적어주세요."],
      ["sections.1.label", "칸 이름을 적어주세요."],
    ]);
  });

  it("안내 질문은 비워도 되고 100자까지 받는다", () => {
    const withPrompt = (length: number) =>
      issues("소설 노트", [section("인물", "가".repeat(length))]);

    expect(withPrompt(0)).toBeUndefined();
    expect(withPrompt(100)).toBeUndefined();
    expect(withPrompt(101)).toEqual([
      ["sections.0.prompt", "100자까지 쓸 수 있어요. 지금 101자예요."],
    ]);
  });

  it("칸은 1개부터 10개까지 받는다", () => {
    const withCount = (count: number) =>
      issues(
        "소설 노트",
        Array.from({ length: count }, () => section("칸")),
      );

    expect(withCount(1)).toBeUndefined();
    expect(withCount(10)).toBeUndefined();
    expect(withCount(0)).toHaveLength(1);
    expect(withCount(11)).toHaveLength(1);
  });
});
