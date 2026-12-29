import { describe, expect, it } from "vitest";

import type { BookNote, BookNoteTemplate } from "@/entities/book-note";

import { createSaveBookNoteSchema } from "../model";
import { toSaveBookNoteRequest } from "./to-save-book-note-request";

const section = (key: string, maxLength = 10) => ({
  key,
  label: key,
  prompt: "",
  placeholder: "",
  maxLength,
});

const TEMPLATES: BookNoteTemplate[] = [
  {
    template: "ONE_SENTENCE",
    name: "한 문장 정리",
    description: "",
    recommended: true,
    sections: [section("summary"), section("reason")],
  },
  {
    template: "FREE",
    name: "자유 노트",
    description: "",
    recommended: false,
    sections: [section("body", 3000)],
  },
];

const NOTE: BookNote = {
  myBookId: 7,
  template: "ONE_SENTENCE",
  sections: [
    { key: "summary", label: "한 문장", content: "요약" },
    { key: "reason", label: "이유", content: "이유" },
  ],
  updatedAt: new Date(2026, 0, 3),
};

describe("toSaveBookNoteRequest", () => {
  const toRequest = (
    contents: Record<string, string>,
    note: BookNote | null,
    template: BookNote["template"] = "ONE_SENTENCE",
  ) => toSaveBookNoteRequest({ template, contents }, TEMPLATES, note);

  it("같은 기록법이면 바뀐 칸만 보낸다", () => {
    expect(toRequest({ summary: "새 요약", reason: "이유" }, NOTE)).toEqual({
      template: "ONE_SENTENCE",
      sections: [{ key: "summary", content: "새 요약" }],
    });
  });

  it("비운 칸은 빈 문자열로 보낸다", () => {
    expect(toRequest({ summary: "요약", reason: "" }, NOTE)?.sections).toEqual([
      { key: "reason", content: "" },
    ]);
  });

  it("바뀐 칸이 없으면 보낼 것이 없다", () => {
    expect(toRequest({ summary: "요약", reason: "이유" }, NOTE)).toBeNull();
  });

  it("새 노트는 채운 칸만 보낸다", () => {
    expect(toRequest({ summary: "요약", reason: "", body: "" }, null)).toEqual({
      template: "ONE_SENTENCE",
      sections: [{ key: "summary", content: "요약" }],
    });
  });

  it("기록법을 바꾸면 새 기록법의 칸만 보낸다", () => {
    expect(
      toRequest({ summary: "요약", reason: "이유", body: "글" }, NOTE, "FREE"),
    ).toEqual({ template: "FREE", sections: [{ key: "body", content: "글" }] });
  });
});

describe("createSaveBookNoteSchema", () => {
  const messages = (
    contents: Record<string, string>,
    template: string = "ONE_SENTENCE",
  ) =>
    createSaveBookNoteSchema(TEMPLATES)
      .safeParse({ template, contents })
      .error?.issues.map(({ path, message }) => [path.at(-1), message]);

  it("고른 기록법의 칸이 모두 비었거나 공백뿐이면 막는다", () => {
    expect(messages({ summary: " ", reason: "\n", body: "글" })).toEqual([
      ["summary", "한 칸 이상 적어주세요."],
    ]);
  });

  it("칸마다 템플릿이 정한 상한까지 받는다", () => {
    expect(messages({ summary: "가".repeat(10) })).toBeUndefined();
    expect(messages({ summary: "요약", reason: "가".repeat(11) })).toEqual([
      ["reason", "10자까지 쓸 수 있어요. 지금 11자예요."],
    ]);
    expect(messages({ body: "가".repeat(3001) }, "FREE")).toEqual([
      ["body", "3,000자까지 쓸 수 있어요. 지금 3,001자예요."],
    ]);
  });

  it("고르지 않은 기록법의 칸이 길어도 막지 않는다", () => {
    expect(
      messages({ summary: "가".repeat(500), body: "글" }, "FREE"),
    ).toBeUndefined();
  });
});
