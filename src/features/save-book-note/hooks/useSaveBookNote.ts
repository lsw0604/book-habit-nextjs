"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { bookNoteQueryKeys, type BookNoteDTO } from "@/entities/book-note";
import type { APIError } from "@/shared/api";

import { saveBookNoteService, type RequestSaveBookNoteDTO } from "../api";

interface SaveBookNoteVariables {
  myBookId: number;
  payload: RequestSaveBookNoteDTO;
}

export const useSaveBookNote = () => {
  const { saveBookNote } = saveBookNoteService;
  const queryClient = useQueryClient();

  return useMutation<BookNoteDTO, APIError, SaveBookNoteVariables>({
    mutationFn: ({ myBookId, payload }) => saveBookNote(myBookId, payload),
    // 일부 칸만 보내도 응답은 노트 전체라 그대로 바꿔 넣는다.
    onSuccess: (response, { myBookId }) => {
      queryClient.setQueryData(
        bookNoteQueryKeys.byMyBook(myBookId).queryKey,
        response,
      );
    },
  });
};
