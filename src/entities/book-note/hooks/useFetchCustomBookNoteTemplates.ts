"use client";

import { useQuery } from "@tanstack/react-query";

import type { APIError } from "@/shared/api";

import {
  bookNoteQueryKeys,
  bookNoteService,
  type CustomBookNoteTemplateDTO,
} from "../api";

/** 내가 만든 기록법 목록. 로그인이 필요하다. */
export const useFetchCustomBookNoteTemplates = () => {
  const { fetchCustomBookNoteTemplates } = bookNoteService;

  return useQuery<CustomBookNoteTemplateDTO[], APIError>({
    queryKey: bookNoteQueryKeys.customTemplates.queryKey,
    queryFn: fetchCustomBookNoteTemplates,
    // 노트를 쓰는 동안 다른 기기에서 뺀 칸이 쓰던 글과 함께 사라지지 않게 한다.
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
};
