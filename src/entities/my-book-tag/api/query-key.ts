import { createQueryKeys } from "@lukemorales/query-key-factory";

export const myBookTagQueryKeys = createQueryKeys("my-book-tag", {
  /** 목록 조회에 `myBookId`가 필수라 목록 키도 서재 항목 단위다. */
  list: (myBookId: number) => ({
    queryKey: [myBookId],
  }),
});
