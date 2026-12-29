"use client";

import { useQuery } from "@tanstack/react-query";

import type { APIError } from "@/shared/api";

import { bookNoteQueryKeys, bookNoteService, type BookNoteDTO } from "../api";
import { selectBookNote } from "../lib";
import type { BookNote } from "../model";

/**
 * 책 한 권의 노트. **`null`은 실패가 아니라 "아직 안 씀"이다.** 아직 모르는
 * `undefined`와 구분해서 쓴다.
 */
export const useFetchBookNote = (myBookId: number) => {
  const { fetchBookNote } = bookNoteService;

  return useQuery<BookNoteDTO | null, APIError, BookNote | null>({
    queryKey: bookNoteQueryKeys.byMyBook(myBookId).queryKey,
    queryFn: () => fetchBookNote(myBookId),
    select: selectBookNote,
    // 서재에 없는 책은 ID가 없어 NaN으로 부른다. 그대로 조회하면 무의미한 400이다.
    enabled: Number.isFinite(myBookId),
  });
};
