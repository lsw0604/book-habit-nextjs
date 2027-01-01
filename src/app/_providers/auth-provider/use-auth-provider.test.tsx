import { beforeEach, expect, it, vi } from "vitest";

import { notifyLoggedOut, notifySessionExpired } from "@/entities/user";
import {
  keepBookNoteDraft,
  readBookNoteDraft,
  type BookNoteDraft,
} from "@/features/save-book-note";
import { renderHookWithClient } from "@test/render-hook-with-client";

import { useAuthProvider } from "./use-auth-provider";

const DRAFT: BookNoteDraft = {
  myBookId: 7,
  openedNote: null,
  input: { templateId: "ONE_SENTENCE", contents: { summary: "쓰던 글" } },
};

beforeEach(() => sessionStorage.clear());

it("로그아웃하면 쓰던 노트를 지우고, 세션이 만료됐을 때는 남긴다", () => {
  // jsdom은 문서 이동을 구현하지 않아 콘솔에 오류를 남긴다.
  vi.spyOn(console, "error").mockImplementation(() => {});
  renderHookWithClient(useAuthProvider);
  keepBookNoteDraft(DRAFT);

  notifySessionExpired("만료");
  expect(readBookNoteDraft(7)).toEqual(DRAFT);

  notifyLoggedOut();
  expect(readBookNoteDraft(7)).toBeNull();
});
