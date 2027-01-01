import { beforeEach, expect, it } from "vitest";

import type { BookNoteDraft } from "../model";
import {
  keepBookNoteDraft,
  readBookNoteDraft,
  removeBookNoteDraft,
  selectBookNoteDraftTemplate,
} from "./book-note-draft";

const DRAFT: BookNoteDraft = {
  myBookId: 7,
  openedNote: {
    myBookId: 7,
    template: "ONE_SENTENCE",
    customTemplate: null,
    sections: [],
    updatedAt: new Date("2026-01-03T05:00:00.000Z"),
  },
  input: { templateId: "ONE_SENTENCE", contents: { summary: "쓰던 글" } },
};

beforeEach(() => sessionStorage.clear());

it("보관한 노트를 날짜까지 그대로 꺼내고, 읽어도 지우지 않는다", () => {
  keepBookNoteDraft(DRAFT);

  expect(readBookNoteDraft(7)).toEqual(DRAFT);
  expect(readBookNoteDraft(7)).toEqual(DRAFT);
});

it("다른 책의 보관은 꺼내지도 고치지도 지우지도 않는다", () => {
  keepBookNoteDraft(DRAFT);

  expect(readBookNoteDraft(8)).toBeNull();
  selectBookNoteDraftTemplate(8, "FREE");
  removeBookNoteDraft(8);
  expect(readBookNoteDraft(7)).toEqual(DRAFT);
});

it("기록법만 바꾸고 쓰던 글은 남긴다", () => {
  keepBookNoteDraft(DRAFT);

  selectBookNoteDraftTemplate(7, "CUSTOM:12");

  expect(readBookNoteDraft(7)?.input).toEqual({
    ...DRAFT.input,
    templateId: "CUSTOM:12",
  });
});

it("책을 주지 않으면 누구의 것이든 지운다", () => {
  keepBookNoteDraft(DRAFT);

  removeBookNoteDraft();

  expect(readBookNoteDraft(7)).toBeNull();
});

it("보관한 것이 없거나 읽을 수 없으면 없는 것으로 본다", () => {
  selectBookNoteDraftTemplate(7, "CUSTOM:12");
  expect(readBookNoteDraft(7)).toBeNull();

  sessionStorage.setItem("book-note-draft", "{망가진 값");
  expect(readBookNoteDraft(7)).toBeNull();
});
