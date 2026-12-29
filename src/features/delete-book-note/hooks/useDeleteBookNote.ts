"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { bookNoteQueryKeys, type BookNoteDTO } from "@/entities/book-note";
import type { APIError } from "@/shared/api";

import { deleteBookNoteService } from "../api";

/** 책마다 노트가 하나라 노트 ID 대신 `myBookId`로 지운다. */
export const useDeleteBookNote = () => {
  const { deleteBookNote } = deleteBookNoteService;
  const queryClient = useQueryClient();

  return useMutation<void, APIError, number>({
    mutationFn: (myBookId) => deleteBookNote(myBookId),
    onSuccess: (_response, myBookId) => {
      const { queryKey } = bookNoteQueryKeys.byMyBook(myBookId);

      queryClient.setQueryData<BookNoteDTO | null>(queryKey, null);
      // 지우기 전에 출발한 재조회가 늦게 도착해 지운 노트를 되살리지 않게 한다.
      queryClient.invalidateQueries({ queryKey });
    },
  });
};
