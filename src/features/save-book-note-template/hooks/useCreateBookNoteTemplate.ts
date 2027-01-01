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
  type RequestCreateBookNoteTemplateDTO,
} from "../api";

export const useCreateBookNoteTemplate = () => {
  const { createBookNoteTemplate } = saveBookNoteTemplateService;
  const queryClient = useQueryClient();

  return useMutation<
    CustomBookNoteTemplate,
    APIError,
    RequestCreateBookNoteTemplateDTO
  >({
    mutationFn: (payload) => createBookNoteTemplate(payload),
    onSuccess: (created) => {
      const { queryKey } = bookNoteQueryKeys.customTemplates;

      // 만들자마자 노트 폼에서 골라야 하므로 다시 불러오기를 기다리지 않고 넣는다.
      queryClient.setQueryData<CustomBookNoteTemplateDTO[]>(
        queryKey,
        (templates) => templates && [...templates, created],
      );
      queryClient.invalidateQueries({ queryKey });
    },
  });
};
