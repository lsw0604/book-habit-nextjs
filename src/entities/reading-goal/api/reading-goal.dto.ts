import type { ReadingGoalMetric } from "../model";

/**
 * `GET /api/reading-goal`·`/{id}` 공통 응답(`ReadingGoalResponseDto`).
 * 목록과 단건의 모양이 같다 — reading-log·my-book-review와 달리 목록에만 붙는 책 정보가 없다.
 */
export interface ReadingGoalDTO {
  id: number;
  year: number;
  /** `null`이면 연간 목표. 명세에는 `type: object`로 찍혀 있지만 실제 값은 1~12 숫자다. */
  month: number | null;
  metric: ReadingGoalMetric;
  targetValue: number;
  createdAt: string;
  updatedAt: string;
}

/** `GET /api/reading-goal` 쿼리 파라미터. 페이지네이션 없이 배열을 통째로 내려준다. */
export interface ReadingGoalListParamsDTO {
  /** 미지정 시 전체 연도. */
  year?: number;
  /** 미지정 시 연간+월간 목표 전체. */
  month?: number;
}
