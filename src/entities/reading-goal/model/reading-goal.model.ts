/**
 * 목표 지표. BE의 `ReadingGoalMetric`과 값이 같아야 한다.
 *
 * `as const`인 이유는 `entities/my-book`의 `MY_BOOK_STATUS`와 같다 — wire 값과
 * 도메인 값이 같아 매퍼가 변환 없이 통과시킨다(`docs/decision-domain-enums.md`).
 */
export const READING_GOAL_METRIC = {
  BOOK_COUNT: "BOOK_COUNT",
  PAGE_COUNT: "PAGE_COUNT",
  MINUTES: "MINUTES",
} as const;

export type ReadingGoalMetric =
  (typeof READING_GOAL_METRIC)[keyof typeof READING_GOAL_METRIC];

/**
 * 독서 목표 한 건. 목록·단건이 같은 모양이라 Summary/Detail로 나누지 않는다.
 *
 * **달성량(현재 값)은 없다.** BE가 목표치만 저장하고 진행도는 내려주지 않는다 —
 * 진행도는 독서 기록·서재를 집계해야 나오므로 여러 entity를 조합하는
 * `widgets`/`views`의 몫이다(`docs/architecture.md` 3장 복합 조회).
 */
export interface ReadingGoal {
  id: number;
  year: number;
  /** `null`이면 연간 목표. */
  month: number | null;
  metric: ReadingGoalMetric;
  targetValue: number;
  /** `2026년` 또는 `2026년 3월`. */
  periodLabel: string;
  /** `20권` · `3,000쪽` · `10시간` 형태. */
  targetLabel: string;
}
