import { z } from "zod";

import {
  READING_GOAL_METRIC,
  readingGoalTargetValueSchema,
  type ReadingGoalMetric,
} from "@/entities/reading-goal";

/** 기간 select에서 "연간"을 뜻하는 값. 1~12는 그대로 월이다. */
export const YEARLY_PERIOD = 0;

export const createReadingGoalSchema = z.object({
  year: z.number().int(),
  /** {@link YEARLY_PERIOD}면 연간, 1~12면 월간. */
  period: z.number().int().min(YEARLY_PERIOD).max(12),
  metric: z.enum(Object.values(READING_GOAL_METRIC) as [ReadingGoalMetric]),
  targetValue: readingGoalTargetValueSchema,
});

export type CreateReadingGoalFormInput = z.input<typeof createReadingGoalSchema>;
export type CreateReadingGoalFormValues = z.output<
  typeof createReadingGoalSchema
>;

/** 기간을 고정해 만들 때의 월. */
export interface ReadingGoalMonth {
  year: number;
  month: number;
}

export const getDefaultCreateReadingGoal = (
  today = new Date(),
): CreateReadingGoalFormInput => ({
  year: today.getFullYear(),
  period: YEARLY_PERIOD,
  metric: READING_GOAL_METRIC.BOOK_COUNT,
  targetValue: "",
});
