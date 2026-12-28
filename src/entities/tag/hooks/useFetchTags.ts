"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

import type { APIError } from "@/shared/api";

import {
  tagQueryKeys,
  tagService,
  type TagDTO,
  type TagListParamsDTO,
} from "../api";

/**
 * 태그를 검색한다. `query`를 생략하면 전체 목록이라, 검색어가 있을 때만 조회하려면
 * 이 훅을 쓰는 컴포넌트를 그때만 그린다.
 *
 * 검색어가 바뀌는 동안에는 이전 결과를 유지한다(`isPlaceholderData`).
 */
export const useFetchTags = (params: TagListParamsDTO = {}) => {
  const { fetchTags } = tagService;

  return useQuery<TagDTO[], APIError>({
    queryKey: tagQueryKeys.list(params).queryKey,
    queryFn: () => fetchTags(params),
    placeholderData: keepPreviousData,
  });
};
