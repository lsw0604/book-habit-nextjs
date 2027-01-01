import { describe, expect, it } from "vitest";

import type { BookNote, BookNoteTemplateId } from "@/entities/book-note";

import {
  createSaveBookNoteSchema,
  type BookNoteTemplateOption,
} from "../model";
import { toSaveBookNoteRequest } from "./to-save-book-note-request";

const section = (key: string, maxLength = 10) => ({
  key,
  label: key,
  prompt: "",
  placeholder: "",
  maxLength,
  removed: false,
});

const custom = (
  id: number,
  sections: BookNoteTemplateOption["sections"],
): BookNoteTemplateOption => ({
  id: `CUSTOM:${id}`,
  template: "CUSTOM",
  customTemplateId: id,
  name: `기록법 ${id}`,
  description: "",
  recommended: false,
  deleted: false,
  sections,
});

const OPTIONS: BookNoteTemplateOption[] = [
  custom(12, [
    section("c_a", 1000),
    { ...section("c_b", 1000), removed: true },
  ]),
  custom(13, [section("c_x"), section("c_y")]),
  {
    id: "ONE_SENTENCE",
    template: "ONE_SENTENCE",
    customTemplateId: null,
    deleted: false,
    name: "한 문장 정리",
    description: "",
    recommended: true,
    sections: [section("summary"), section("reason")],
  },
  {
    id: "FREE",
    template: "FREE",
    customTemplateId: null,
    deleted: false,
    name: "자유 노트",
    description: "",
    recommended: false,
    sections: [section("body", 3000)],
  },
];

const NOTE: BookNote = {
  myBookId: 7,
  template: "ONE_SENTENCE",
  customTemplate: null,
  sections: [
    { ...section("summary"), content: "요약" },
    { ...section("reason"), content: "이유" },
  ],
  updatedAt: new Date(2026, 0, 3),
};

const CUSTOM_NOTE: BookNote = {
  ...NOTE,
  template: "CUSTOM",
  customTemplate: { id: 12, name: "기록법 12", deleted: false },
  sections: [
    { ...section("c_a", 1000), content: "가" },
    { ...section("c_b", 1000), removed: true, content: "나" },
  ],
};

describe("toSaveBookNoteRequest", () => {
  const toRequest = (
    contents: Record<string, string>,
    note: BookNote | null,
    templateId: BookNoteTemplateId = "ONE_SENTENCE",
  ) => toSaveBookNoteRequest({ templateId, contents }, OPTIONS, note);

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

  it("기본 기록법에는 내 기록법의 ID를 넣지 않는다", () => {
    expect(toRequest({ summary: "새 요약" }, NOTE)).not.toHaveProperty(
      "customTemplateId",
    );
  });

  it("내 기록법은 ID와 함께 바뀐 칸만 보낸다. 뺀 칸도 비울 수 있다", () => {
    const toCustom = (contents: Record<string, string>) =>
      toRequest(contents, CUSTOM_NOTE, "CUSTOM:12");

    expect(toCustom({ c_a: "새 글", c_b: "나" })).toEqual({
      template: "CUSTOM",
      customTemplateId: 12,
      sections: [{ key: "c_a", content: "새 글" }],
    });
    expect(toCustom({ c_a: "가", c_b: "" })?.sections).toEqual([
      { key: "c_b", content: "" },
    ]);
    expect(toCustom({ c_a: "가", c_b: "나" })).toBeNull();
  });

  it("내 기록법끼리 바꿔도 기록법을 바꾼 것이다", () => {
    expect(
      toRequest({ c_a: "가", c_x: "글", c_y: "" }, CUSTOM_NOTE, "CUSTOM:13"),
    ).toEqual({
      template: "CUSTOM",
      customTemplateId: 13,
      sections: [{ key: "c_x", content: "글" }],
    });
  });
});

describe("createSaveBookNoteSchema", () => {
  const messages = (
    contents: Record<string, string | undefined>,
    templateId: string = "ONE_SENTENCE",
  ) =>
    createSaveBookNoteSchema(OPTIONS)
      .safeParse({ templateId, contents })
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

  it("내 기록법은 1,000자까지 받고, 값이 아직 없는 칸이 있어도 막지 않는다", () => {
    const text = (length: number) => "가".repeat(length);

    expect(
      messages(
        { c_a: text(1000), c_b: undefined, body: undefined },
        "CUSTOM:12",
      ),
    ).toBeUndefined();
    expect(messages({ c_a: text(1001) }, "CUSTOM:12")).toEqual([
      ["c_a", "1,000자까지 쓸 수 있어요. 지금 1,001자예요."],
    ]);
  });
});
