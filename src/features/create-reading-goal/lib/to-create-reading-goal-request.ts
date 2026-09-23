import {
  READING_GOAL_METRIC,
  type ReadingGoalMetric,
} from "@/entities/reading-goal";

import type { RequestCreateReadingGoalDTO } from "../api";
import { YEARLY_PERIOD, type CreateReadingGoalFormValues } from "../model";

/** 폼이 받는 단위. 시간 목표만 BE(분)와 다르다. */
export const READING_GOAL_INPUT_UNIT: Record<ReadingGoalMetric, string> = {
  [READING_GOAL_METRIC.BOOK_COUNT]: "권",
  [READING_GOAL_METRIC.PAGE_COUNT]: "쪽",
  [READING_GOAL_METRIC.MINUTES]: "시간",
};

export const toCreateReadingGoalRequest = ({
  year,
  period,
  metric,
  targetValue,
}: CreateReadingGoalFormValues): RequestCreateReadingGoalDTO => ({
  year,
  // 연간 목표는 month를 아예 보내지 않는다(명세: "미지정 시 연간 목표").
  ...(period === YEARLY_PERIOD ? {} : { month: period }),
  metric,
  targetValue:
    metric === READING_GOAL_METRIC.MINUTES ? targetValue * 60 : targetValue,
});
