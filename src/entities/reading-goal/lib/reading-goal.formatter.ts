import { formatMinutes } from "@/shared/lib";

import {
  READING_GOAL_METRIC,
  READING_GOAL_METRIC_OPTIONS,
  type ReadingGoal,
  type ReadingGoalMetric,
} from "../model";

/** `2026년` 또는 `2026년 3월`. */
export const formatReadingGoalPeriod = (
  year: number,
  month: number | null,
): string => (month === null ? `${year}년` : `${year}년 ${month}월`);

/**
 * `2026년 연간 독서 시간 목표` 또는 `2026년 3월 읽은 책 목표`. 연도·월·지표가 목표의
 * 정체성이라 이 이름이면 어떤 목표인지 하나로 정해진다.
 */
export const formatReadingGoalName = ({
  year,
  month,
  metric,
}: Pick<ReadingGoal, "year" | "month" | "metric">): string => {
  const period = formatReadingGoalPeriod(year, month);
  const label = READING_GOAL_METRIC_OPTIONS.find(
    (option) => option.metric === metric,
  )?.label;

  return [period, month === null && "연간", label, "목표"]
    .filter(Boolean)
    .join(" ");
};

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
