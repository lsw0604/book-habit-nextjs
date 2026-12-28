/** `GET /api/tag` 아이템(`TagResponseDto`). 소유자 없이 모두가 함께 쓰는 태그다. */
export interface TagDTO {
  id: number;
  value: string;
}

/** `GET /api/tag` 쿼리 파라미터. */
export interface TagListParamsDTO {
  /** 완성형(`자기계발`)과 초성(`ㅈㄱㄱㅂ`)을 모두 찾는다. 생략하면 전체 목록이다. */
  query?: string;
  /** 최대 개수. BE 기본값은 10이다. */
  limit?: number;
}
