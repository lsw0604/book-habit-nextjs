import type { ReadingGoalMetric } from "@/entities/reading-goal";

/** `POST /api/reading-goal` 바디(`CreateReadingGoalDto`). */
export interface RequestCreateReadingGoalDTO {
  year: number;
  /** 생략하면 연간 목표. */
  month?: number;
  metric: ReadingGoalMetric;
  /** `MINUTES`면 분 단위다. */
  targetValue: number;
}
