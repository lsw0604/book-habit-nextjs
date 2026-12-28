import type { ResponsePagination } from "@/shared/api";

import type { MyBookListItemDTO } from "../api";
import type { MyBookShelfIndex } from "../model";

/** 모듈 레벨에 둔다 — 인라인이면 렌더마다 맵을 새로 만든다(`selectMyBookSummaries` 참고). */
export const selectMyBookShelfIndex = (
  data: ResponsePagination<MyBookListItemDTO>,
): MyBookShelfIndex =>
  new Map(
    data.items.map((item) => [
      item.book.isbn,
      { myBookId: item.id, status: item.status },
    ]),
  );
