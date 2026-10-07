"use client";

import { useQuery } from "@tanstack/react-query";

import type { APIError } from "@/shared/api";

import {
  publicTagQueryKeys,
  publicTagService,
  type PublicTagDTO,
  type PublicTagListParamsDTO,
} from "../api";
import { selectPublicTagCloud } from "../lib";
import type { PublicTag } from "../model";

/** 인기 태그 집계를 클라우드용으로 조회한다. 단계·순서는 `selectPublicTagCloud` 참고. */
export const useFetchPublicTags = (params: PublicTagListParamsDTO = {}) => {
  const { fetchPublicTags } = publicTagService;

  return useQuery<PublicTagDTO[], APIError, PublicTag[]>({
    queryKey: publicTagQueryKeys.list(params).queryKey,
    queryFn: () => fetchPublicTags(params),
    select: selectPublicTagCloud,
  });
};
