import { expect, it } from "vitest";

import type { BookNote, CustomBookNoteTemplate } from "@/entities/book-note";

import { findUnsavedSectionKeys } from "./find-unsaved-section-keys";

const section = (key: string) => ({
  key,
  label: key,
  prompt: "",
  placeholder: "",
  maxLength: 1000,
});

const TEMPLATE: CustomBookNoteTemplate = {
  id: 12,
  name: "소설 노트",
  description: "",
  sections: ["c_a", "c_b", "c_c"].map(section),
};

/** `c_a`에만 저장된 글이 있다. */
const toNote = (templateId: number): BookNote => ({
  myBookId: 7,
  template: "CUSTOM",
  customTemplate: { id: templateId, name: "노트", deleted: false },
  sections: [
    { ...section("c_a"), content: "저장된 글", removed: false },
    { ...section("c_b"), content: "", removed: false },
  ],
  updatedAt: new Date(2026, 0, 3),
});

const CONTENTS = { c_a: "고친 글", c_b: "새 글", c_c: "  " };

it("글이 있지만 저장된 글이 없는 칸만 찾는다", () => {
  expect(findUnsavedSectionKeys(TEMPLATE, toNote(12), CONTENTS)).toEqual([
    "c_b",
  ]);
});

it("새 노트나 다른 기록법으로 쓴 노트면 글이 있는 칸이 모두 해당한다", () => {
  const expected = ["c_a", "c_b"];

  expect(findUnsavedSectionKeys(TEMPLATE, null, CONTENTS)).toEqual(expected);
  expect(findUnsavedSectionKeys(TEMPLATE, toNote(13), CONTENTS)).toEqual(
    expected,
  );
});
