import type { MyBookTagDTO } from "../api";
import type { MyBookTag } from "../model";
import { toMyBookTagViewModel } from "./my-book-tag.mapper";

/**
 * 정렬은 BE 순서(`createdAt` 오름차순 — 붙인 순서)를 그대로 쓴다. 모듈 레벨에 둬
 * 참조를 고정한다(인라인 화살표는 렌더마다 새 함수라 TanStack Query가 재사용 못 한다).
 */
export const selectMyBookTagList = (data: MyBookTagDTO[]): MyBookTag[] =>
  data.map(toMyBookTagViewModel);
