"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  bookNoteQueryKeys,
  type CustomBookNoteTemplateDTO,
} from "@/entities/book-note";
import type { APIError } from "@/shared/api";

import { deleteBookNoteTemplateService } from "../api";

export const useDeleteBookNoteTemplate = () => {
  const { deleteBookNoteTemplate } = deleteBookNoteTemplateService;
  const queryClient = useQueryClient();
  const { queryKey } = bookNoteQueryKeys.customTemplates;

  return useMutation<void, APIError, number>({
    mutationFn: (id) => deleteBookNoteTemplate(id),
    onSuccess: (_response, id) => {
      queryClient.setQueryData<CustomBookNoteTemplateDTO[]>(
        queryKey,
        (templates) => templates?.filter((template) => template.id !== id),
      );
      queryClient.invalidateQueries({ queryKey });
      // 이 기록법으로 쓴 노트는 남지만 `customTemplate.deleted`가 바뀐다.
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
