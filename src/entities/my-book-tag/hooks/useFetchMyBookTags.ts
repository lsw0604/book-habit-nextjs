"use client";

import { useQuery } from "@tanstack/react-query";

import type { APIError } from "@/shared/api";

import {
  myBookTagQueryKeys,
  myBookTagService,
  type MyBookTagDTO,
} from "../api";
import { selectMyBookTagList } from "../lib";
import type { MyBookTag } from "../model";

/** 서재 항목 하나의 태그 목록. `library/[id]` 같은 MyBook 상세 화면에서 쓴다. */
export const useFetchMyBookTags = (myBookId: number) => {
  const { fetchMyBookTags } = myBookTagService;

  return useQuery<MyBookTagDTO[], APIError, MyBookTag[]>({
    queryKey: myBookTagQueryKeys.list(myBookId).queryKey,
    queryFn: () => fetchMyBookTags(myBookId),
    select: selectMyBookTagList,
    // 라우트 파라미터가 숫자가 아니면 NaN이 된다. 그 상태로 조회하면 무의미한 404다.
    enabled: Number.isFinite(myBookId),
  });
};
