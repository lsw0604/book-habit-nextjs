"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  bookNoteQueryKeys,
  type CustomBookNoteTemplate,
  type CustomBookNoteTemplateDTO,
} from "@/entities/book-note";
import type { APIError } from "@/shared/api";

import {
  saveBookNoteTemplateService,
  type RequestUpdateBookNoteTemplateDTO,
} from "../api";

interface UpdateBookNoteTemplateVariables {
  id: number;
  payload: RequestUpdateBookNoteTemplateDTO;
}

export const useUpdateBookNoteTemplate = () => {
  const { updateBookNoteTemplate } = saveBookNoteTemplateService;
  const queryClient = useQueryClient();
  const { queryKey } = bookNoteQueryKeys.customTemplates;

  return useMutation<
    CustomBookNoteTemplate,
    APIError,
    UpdateBookNoteTemplateVariables
  >({
    mutationFn: ({ id, payload }) => updateBookNoteTemplate(id, payload),
    onSuccess: (updated) => {
      queryClient.setQueryData<CustomBookNoteTemplateDTO[]>(
        queryKey,
        (templates) =>
          templates?.map((template) =>
            template.id === updated.id ? updated : template,
          ),
      );
      queryClient.invalidateQueries({ queryKey });
      // 이 기록법으로 쓴 다른 책의 노트에도 바로 반영된다.
      queryClient.invalidateQueries({
        queryKey: bookNoteQueryKeys.byMyBook._def,
      });
    },
    onError: ({ statusCode }) => {
      // 다른 곳에서 이미 지웠다. 목록에서도 빠지게 한다.
      if (statusCode === 404) queryClient.invalidateQueries({ queryKey });
    },
  });
};
