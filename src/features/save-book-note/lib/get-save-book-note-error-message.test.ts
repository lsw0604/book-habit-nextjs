import { expect, it } from "vitest";

import { APIError } from "@/shared/api";

import { getSaveBookNoteErrorMessage } from "./get-save-book-note-error-message";

const http = (statusCode: number) =>
  new APIError("서버 원문", "server", statusCode);

it("내 기록법의 404와 400은 무엇을 하면 되는지 알린다", () => {
  expect(getSaveBookNoteErrorMessage(http(404), "CUSTOM")).toBe(
    "이 기록법을 찾을 수 없어요. 다른 기록법을 골라주세요.",
  );
  expect(getSaveBookNoteErrorMessage(http(400), "CUSTOM")).toBe(
    "기록법이 다른 곳에서 바뀌었을 수 있어요. 쓴 글을 복사해 둔 뒤 다시 열어주세요.",
  );
});

it("기본 기록법이거나 다른 오류면 공통 문구를 쓴다", () => {
  expect(getSaveBookNoteErrorMessage(http(404), "FREE")).toBe(
    http(404).userMessage,
  );
  expect(getSaveBookNoteErrorMessage(http(500), "CUSTOM")).toBe(
    http(500).userMessage,
  );
  expect(getSaveBookNoteErrorMessage(new Error(), "FREE")).toBe(
    "노트를 저장하지 못했어요.",
  );
});
