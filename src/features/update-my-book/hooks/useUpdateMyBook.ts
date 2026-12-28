"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { type MyBookDetailDTO, myBookQueryKeys } from "@/entities/my-book";
import { APIError } from "@/shared/api";

import { updateMyBookService, RequestUpdateMyBookDTO } from "../api";

interface UpdateMyBookVariables {
  id: number;
  payload: RequestUpdateMyBookDTO;
}

export const useUpdateMyBook = () => {
  const { updateMyBook } = updateMyBookService;
  const queryClient = useQueryClient();

  return useMutation<
    MyBookDetailDTO,
    APIError,
    UpdateMyBookVariables,
    {
      previousDetail: MyBookDetailDTO | undefined;
      id: number;
    }
  >({
    mutationFn: ({ id, payload }) => updateMyBook(id, payload),
    onMutate: async ({ id, payload }) => {
      const detailKey = myBookQueryKeys.detail(id).queryKey;
      await queryClient.cancelQueries({ queryKey: detailKey });

      const previousDetail =
        queryClient.getQueryData<MyBookDetailDTO>(detailKey);

      if (previousDetail) {
        const optimisticUpdatedMyBook: MyBookDetailDTO = {
          ...previousDetail,
          status: payload.status ?? previousDetail.status,
          rating:
            payload.rating !== undefined
              ? payload.rating
              : previousDetail.rating,
          updatedAt: new Date().toISOString(),
        };

        queryClient.setQueryData(detailKey, optimisticUpdatedMyBook);
      }

      return { previousDetail, id };
    },
    onError: (_err, _variables, context) => {
      if (context) {
        const { id, previousDetail } = context;
        queryClient.setQueryData(
          myBookQueryKeys.detail(id).queryKey,
          previousDetail,
        );
      }
    },
    onSuccess: (data) => {
      const { id, book } = data;

      queryClient.invalidateQueries({ queryKey: myBookQueryKeys.list._def });
      queryClient.setQueryData(myBookQueryKeys.detail(id).queryKey, data);

      if (book?.isbn) {
        queryClient.setQueryData(
          myBookQueryKeys.byIsbn(book.isbn).queryKey,
          data,
        );
      }
    },
  });
};
