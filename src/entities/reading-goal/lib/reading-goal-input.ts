import { READING_GOAL_METRIC, type ReadingGoalMetric } from "../model";

const MINUTES_PER_HOUR = 60;

/** 폼에 입력한 값을 서버 단위로 바꾼다. 독서 시간만 단위가 다르다(시간 → 분). */
export const toReadingGoalTargetValue = (
  metric: ReadingGoalMetric,
  inputValue: number,
): number =>
  metric === READING_GOAL_METRIC.MINUTES
    ? inputValue * MINUTES_PER_HOUR
    : inputValue;

/**
 * 저장된 목표 값을 폼의 입력 단위로 바꾼다.
 *
 * 폼은 1 이상의 정수만 받으므로 분은 반올림하고 최소 1로 둔다. 그래서 90분처럼 시간으로
 * 나누어떨어지지 않는 값은 되돌렸을 때 원래 값이 아니다. 고치지 않은 값을 이 결과로 다시
 * 저장하면 안 된다.
 */
export const toReadingGoalInputValue = (
  metric: ReadingGoalMetric,
  targetValue: number,
): number =>
  metric === READING_GOAL_METRIC.MINUTES
    ? Math.max(1, Math.round(targetValue / MINUTES_PER_HOUR))
    : targetValue;
