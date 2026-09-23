import { formatMinutes } from "@/shared/lib";

import { READING_GOAL_METRIC, type ReadingGoalMetric } from "../model";

/** `2026년` 또는 `2026년 3월`. */
export const formatReadingGoalPeriod = (
  year: number,
  month: number | null,
): string => (month === null ? `${year}년` : `${year}년 ${month}월`);

/** 지표에 맞는 단위를 붙인다. 시간은 분 단위 값이라 `1시간 30분`처럼 풀어 쓴다. */
export const formatReadingGoalValue = (
  metric: ReadingGoalMetric,
  value: number,
): string => {
  switch (metric) {
    case READING_GOAL_METRIC.BOOK_COUNT:
      return `${value.toLocaleString("ko-KR")}권`;
    case READING_GOAL_METRIC.PAGE_COUNT:
      return `${value.toLocaleString("ko-KR")}쪽`;
    case READING_GOAL_METRIC.MINUTES:
      return formatMinutes(value);
  }
};
