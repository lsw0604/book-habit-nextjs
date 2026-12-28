/**
 * `GET /api/public-tag` 아이템. 전체 사용자의 서재에서 태그별로 몇 번 붙었는지
 * 집계한 값이다.
 *
 * **서로 다른 사용자 2명 이상이 쓴 태그만 내려온다.** `Tag.value`가 자유 텍스트라
 * 한 사람만 쓴 태그를 공개하면 그 사람의 사적인 메모가 노출되기 때문이다. 그래서
 * 내 서재의 태그가 여기 안 보이는 건 정상이고, `count`의 합이 내 태그 수와
 * 맞아떨어지지 않는다.
 */
export interface PublicTagDTO {
  tagId: number;
  value: string;
  /** 이 태그가 붙은 서재 항목(MyBook) 수 — 전체 사용자 합산. */
  count: number;
}

/** `GET /api/public-tag` 쿼리 파라미터. */
export interface PublicTagListParamsDTO {
  /**
   * 이 책에 붙은 태그만 집계한다. ISBN-10/13 + 하이픈 모두 허용되고 BE가
   * ISBN-13으로 정규화한다. 생략하면 전체 집계다.
   *
   * 서재에 담긴 적 없는 책은 404가 아니라 빈 배열이다.
   */
  isbn?: string;
  /**
   * 상위 몇 개까지. **BE 제약은 1~50이고 기본값은 20**이다(범위를 벗어나면 400).
   * 클라우드는 20개 안팎이 읽을 수 있는 한계다.
   */
  limit?: number;
}
