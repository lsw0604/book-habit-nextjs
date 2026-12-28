import type { QueryClient } from "@tanstack/react-query";

import { myBookQueryKeys } from "@/entities/my-book";
import { readingLogQueryKeys } from "@/entities/reading-log";

/**
 * 기록을 저장한 뒤 낡은 조회를 무효화한다.
 *
 * 서재 쪽까지 무효화하는 이유는 서버가 기록을 저장하면서 책의 진행 쪽수와 상태를 함께
 * 바꾸기 때문이다. 그 값은 기록 응답에 없어서 다시 조회해야 한다.
 */
export const invalidateReadingLogCaches = (
  queryClient: QueryClient,
  myBookId: number,
): void => {
  const queryKeys = [
    readingLogQueryKeys.list._def,
    readingLogQueryKeys.infiniteList._def,
    myBookQueryKeys.detail(myBookId).queryKey,
    myBookQueryKeys.byIsbn._def,
    myBookQueryKeys.list._def,
  ];

  for (const queryKey of queryKeys) {
    queryClient.invalidateQueries({ queryKey });
  }
};
