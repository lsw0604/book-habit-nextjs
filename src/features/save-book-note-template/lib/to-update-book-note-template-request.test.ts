import { describe, expect, it } from "vitest";

import type { CustomBookNoteTemplate } from "@/entities/book-note";

import type { SaveBookNoteTemplateFormValues } from "../model";
import { toUpdateBookNoteTemplateRequest } from "./to-update-book-note-template-request";

const TEMPLATE: CustomBookNoteTemplate = {
  id: 12,
  name: "소설 노트",
  description: "소설을 읽고 쓰는 노트",
  sections: ["a", "b"].map((key) => ({
    key: `c_${key}`,
    label: `칸 ${key}`,
    prompt: `질문 ${key}`,
    placeholder: "",
    maxLength: 1000,
  })),
};

const A = { sectionKey: "c_a", label: "칸 a", prompt: "질문 a" };
const B = { sectionKey: "c_b", label: "칸 b", prompt: "질문 b" };

const toRequest = (values: Partial<SaveBookNoteTemplateFormValues>) =>
  toUpdateBookNoteTemplateRequest(
    { name: "소설 노트", sections: [A, B], ...values },
    TEMPLATE,
  );

describe("toUpdateBookNoteTemplateRequest", () => {
  // 서버는 빠진 칸을 기록법에서 빼고, 빠진 설명을 빈 문자열로 바꾼다.
  it("이름만 바꿔도 모든 칸과 원래 설명을 함께 보낸다", () => {
    expect(toRequest({ name: "새 이름" })).toStrictEqual({
      name: "새 이름",
      description: "소설을 읽고 쓰는 노트",
      sections: [
        { key: "c_a", label: "칸 a", prompt: "질문 a" },
        { key: "c_b", label: "칸 b", prompt: "질문 b" },
      ],
    });
  });

  it("새 칸에는 key를 넣지 않는다", () => {
    const added = { sectionKey: null, label: "새 칸", prompt: "" };

    expect(toRequest({ sections: [added, A, B] })?.sections[0]).toStrictEqual({
      label: "새 칸",
      prompt: "",
    });
  });

  it("바뀐 것이 없으면 보낼 것이 없다", () => {
    expect(toRequest({})).toBeNull();
  });

  it("순서, 질문, 칸 수만 바꿔도 보낸다", () => {
    expect(toRequest({ sections: [B, A] })).not.toBeNull();
    expect(toRequest({ sections: [A, { ...B, prompt: "" }] })).not.toBeNull();
    expect(toRequest({ sections: [A] })).not.toBeNull();
  });
});
