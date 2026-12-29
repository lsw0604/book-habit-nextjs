"use client";

import { useQuery } from "@tanstack/react-query";

import type { APIError } from "@/shared/api";

import {
  bookNoteQueryKeys,
  bookNoteService,
  type BookNoteTemplateDTO,
} from "../api";

/** 기록법 목록. 질문과 글자 수 상한의 유일한 출처다. */
export const useFetchBookNoteTemplates = () => {
  const { fetchBookNoteTemplates } = bookNoteService;

  return useQuery<BookNoteTemplateDTO[], APIError>({
    queryKey: bookNoteQueryKeys.templates.queryKey,
    queryFn: fetchBookNoteTemplates,
    // 서버를 배포할 때만 바뀐다.
    staleTime: Infinity,
  });
};
