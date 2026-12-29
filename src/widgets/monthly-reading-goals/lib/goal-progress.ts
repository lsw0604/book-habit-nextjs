import {
  READING_GOAL_METRIC,
  type ReadingGoal,
  type ReadingGoalMetric,
} from "@/entities/reading-goal";
import type { ReadingLogSummary } from "@/entities/reading-log";

export interface GoalProgress {
  /** 지금까지 채운 값. 목표치와 같은 단위(쪽·분)다. */
  current: number;
  /** 0~100. */
  percent: number;
}

const sumByMetric = (
  metric: ReadingGoalMetric,
  logs: readonly ReadingLogSummary[],
): number | null => {
  switch (metric) {
    case READING_GOAL_METRIC.PAGE_COUNT:
      return logs.reduce((sum, log) => sum + log.pagesRead, 0);
    case READING_GOAL_METRIC.MINUTES:
      return logs.reduce((sum, log) => sum + log.readingMinutes, 0);
    case READING_GOAL_METRIC.BOOK_COUNT:
      return null;
  }
};

/**
 * 목표 기간의 독서 기록으로 달성량을 구한다. BE가 목표치만 내려주기 때문이다.
 *
 * 권수는 `null`이다. 서재 목록에 완독한 날짜가 없어 이번 달에 다 읽은 책을 셀 수 없다.
 * BE가 목록에 `finishedAt`을 실으면 그때 더한다.
 */
export const getGoalProgress = (
  { metric, targetValue }: Pick<ReadingGoal, "metric" | "targetValue">,
  logs: readonly ReadingLogSummary[],
): GoalProgress | null => {
  const current = sumByMetric(metric, logs);
  if (current === null) return null;

  // 내림한다. 반올림하면 다 채우기 전에 100%로 보인다.
  const percent = Math.min(100, Math.floor((current / targetValue) * 100));
  return { current, percent };
};
