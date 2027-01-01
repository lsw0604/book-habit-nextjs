import { expect, it } from "vitest";

import { getBookNoteTemplateId } from "./book-note-template-id";

it("기본 기록법은 그 이름이, 내 기록법은 ID를 붙인 값이 식별자다", () => {
  expect(
    getBookNoteTemplateId({ template: "FREE", customTemplate: null }),
  ).toBe("FREE");
  expect(
    getBookNoteTemplateId({
      template: "CUSTOM",
      customTemplate: { id: 12, name: "소설 노트", deleted: false },
    }),
  ).toBe("CUSTOM:12");
});
