"use client";

import { useQuery } from "@tanstack/react-query";

import type { APIError, ResponsePagination } from "@/shared/api";

import {
  myBookQueryKeys,
  myBookService,
  type MyBookListItemDTO,
  type MyBookListParamsDTO,
} from "../api";
import { selectMyBookShelfIndex } from "../lib";
import type { MyBookShelfIndex } from "../model";

/**
 * `useFetchMyBooks()`(필터 없음)와 **같은 쿼리 키**여야 한다. 그래야 서재 화면에서
 * 받은 목록을 그대로 재사용하고, 담기·상태 변경·빼기가 이미 무효화하는
 * `myBookQueryKeys.list._def`로 이 맵도 함께 갱신된다. 필터를 넣으면 키가 갈라져
 * 서재 일부만으로 맵을 만들게 된다.
 */
const WHOLE_SHELF_PARAMS: MyBookListParamsDTO = {};

/**
 * 내 서재를 ISBN으로 찾는 맵. 서재 목록은 한 번에 전부 받는 설계라(limit 2000)
 * 서재 밖 목록(검색 결과 등)과 대조할 때 ISBN마다 서버에 묻지 않는다.
 *
 * 비로그인이면 `enabled: false`로 부른다 — 이 엔드포인트는 401을 준다.
 */
export const useMyBookShelfIndex = ({ enabled }: { enabled: boolean }) => {
  const { fetchMyBooks } = myBookService;

  return useQuery<
    ResponsePagination<MyBookListItemDTO>,
    APIError,
    MyBookShelfIndex
  >({
    queryKey: myBookQueryKeys.list(WHOLE_SHELF_PARAMS).queryKey,
    queryFn: () => fetchMyBooks(WHOLE_SHELF_PARAMS),
    select: selectMyBookShelfIndex,
    enabled,
  });
};
