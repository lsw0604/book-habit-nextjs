"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter } from "next/navigation";

import { myBookQueryKeys, type MyBookDetailDTO } from "@/entities/my-book";
import type { APIError } from "@/shared/api";

import { deleteMyBookService } from "../api";

/**
 * TODO: my-book-quote, my-book-tag, reading-log등 queryKeys remove 추가
 */
export const useDeleteMyBook = () => {
  const { deleteMyBook } = deleteMyBookService;
  const queryClient = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();

  return useMutation<
    void,
    APIError,
    number,
    {
      previousDetail: MyBookDetailDTO | null | undefined;
      isbn?: string;
    }
  >({
    mutationFn: async (id) => deleteMyBook(id),
    onMutate: async (id) => {
      const detailKey = myBookQueryKeys.detail(id).queryKey;
      await queryClient.cancelQueries({ queryKey: detailKey });

      const previousDetail =
        queryClient.getQueryData<MyBookDetailDTO>(detailKey);

      let isbn = previousDetail?.book.isbn;

      if (!isbn) {
        const existQueries = queryClient.getQueriesData<MyBookDetailDTO>({
          queryKey: myBookQueryKeys.byIsbn._def,
        });
        const found = existQueries.find(([_, data]) => data?.id === id);
        isbn = found?.[1]?.book?.isbn;
      }

      if (isbn) {
        const existKey = myBookQueryKeys.byIsbn(isbn).queryKey;
        await queryClient.cancelQueries({ queryKey: existKey });
        queryClient.setQueryData(existKey, null);
      }

      return { previousDetail, isbn };
    },
    onError: (_err, id, context) => {
      if (context) {
        const { previousDetail, isbn } = context;

        if (previousDetail) {
          queryClient.setQueryData(
            myBookQueryKeys.detail(id).queryKey,
            previousDetail,
          );
        }

        if (isbn && previousDetail) {
          queryClient.setQueryData(
            myBookQueryKeys.byIsbn(isbn).queryKey,
            previousDetail,
          );
        }
      }
    },
    onSuccess: (_data, id, context) => {
      const { isbn } = context;

      if (pathname === `/library/${id}`) {
        router.replace("/library");
      }

      queryClient.invalidateQueries({ queryKey: myBookQueryKeys.list._def });

      if (isbn) {
        queryClient.setQueryData(myBookQueryKeys.byIsbn(isbn).queryKey, null);
      }

      queryClient.removeQueries({
        queryKey: myBookQueryKeys.detail(id).queryKey,
      });
    },
  });
};
