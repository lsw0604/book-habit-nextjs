"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter } from "next/navigation";

import { myBookQueryKeys, type MyBookDetailDTO } from "@/entities/my-book";
import { readingLogQueryKeys } from "@/entities/reading-log";
import type { APIError } from "@/shared/api";

import { deleteMyBookService } from "../api";

/**
 * TODO: my-book-quote, my-book-tag 등 queryKeys remove 추가
 *
 * 캐시는 성공한 뒤에만 바꾼다. 먼저 바꾸면 "서재에 없음" 화면으로 넘어가면서 확인 창이
 * 사라져, 실패해도 안내할 곳이 없다.
 */
export const useDeleteMyBook = () => {
  const { deleteMyBook } = deleteMyBookService;
  const queryClient = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();

  return useMutation<void, APIError, number>({
    mutationFn: (id) => deleteMyBook(id),
    onSuccess: (_data, id) => {
      if (pathname === `/library/${id}`) {
        router.replace("/library");
      }

      queryClient.setQueriesData<MyBookDetailDTO | null>(
        { queryKey: myBookQueryKeys.byIsbn._def },
        (myBook) => (myBook?.id === id ? null : myBook),
      );
      // 삭제 전에 출발한 재조회가 늦게 도착해 지운 책을 되살리지 않게 한다.
      queryClient.invalidateQueries({ queryKey: myBookQueryKeys.byIsbn._def });
      queryClient.invalidateQueries({ queryKey: myBookQueryKeys.list._def });
      // 책의 독서 기록도 함께 지워진다. 여러 책의 기록을 모아 보는 화면에 남지 않게 한다.
      queryClient.invalidateQueries({
        queryKey: readingLogQueryKeys.list._def,
      });
      queryClient.invalidateQueries({
        queryKey: readingLogQueryKeys.infiniteList._def,
      });
      queryClient.removeQueries({
        queryKey: myBookQueryKeys.detail(id).queryKey,
      });
    },
  });
};
