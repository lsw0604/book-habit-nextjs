import { z } from "zod";

import {
  READING_GOAL_METRIC,
  type ReadingGoalMetric,
} from "@/entities/reading-goal";

/** 기간 select에서 "연간"을 뜻하는 값. 1~12는 그대로 월이다. */
export const YEARLY_PERIOD = 0;

/**
 * `targetValue`는 인풋이 문자열을 들고 있다가 제출 시 숫자가 된다
 * (`useFormWithSchema`의 input/output 제네릭 참고). `MINUTES`는 사용자가
 * **시간** 단위로 입력한다 — 분으로 바꾸는 건 `toCreateReadingGoalRequest`의 몫이다.
 */
export const createReadingGoalSchema = z.object({
  year: z.number().int(),
  /** {@link YEARLY_PERIOD}면 연간, 1~12면 월간. */
  period: z.number().int().min(YEARLY_PERIOD).max(12),
  metric: z.enum(Object.values(READING_GOAL_METRIC) as [ReadingGoalMetric]),
  targetValue: z
    .string()
    .trim()
    .min(1, { message: "목표 값을 입력해주세요." })
    .regex(/^\d+$/, { message: "숫자만 입력해주세요." })
    .transform(Number)
    .refine((value) => value > 0, { message: "1 이상이어야 해요." }),
});

export type CreateReadingGoalFormInput = z.input<typeof createReadingGoalSchema>;
export type CreateReadingGoalFormValues = z.output<
  typeof createReadingGoalSchema
>;

export const getDefaultCreateReadingGoal = (
  today = new Date(),
): CreateReadingGoalFormInput => ({
  year: today.getFullYear(),
  period: YEARLY_PERIOD,
  metric: READING_GOAL_METRIC.BOOK_COUNT,
  targetValue: "",
});
