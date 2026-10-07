/**
 * **가상 API** — BE에 아직 없다. 태그 클라우드 UI를 먼저 만들려고 모양을 가정했다.
 * BE가 실제로 추가하면 이 파일을 명세에 맞춘다.
 *
 * `GET /api/public-tag` 아이템. 전체 사용자의 서재에서 태그별로 몇 번 붙었는지 집계한 값.
 */
export interface PublicTagDTO {
  tagId: number;
  value: string;
  /** 이 태그가 붙은 서재 항목 수. */
  count: number;
}

/** `GET /api/public-tag` 쿼리 파라미터(가정). */
export interface PublicTagListParamsDTO {
  /** 상위 몇 개까지. 클라우드는 20개 안팎이 읽을 수 있는 한계다. */
  limit?: number;
}
