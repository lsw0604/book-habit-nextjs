import {
  toReadingGoalTargetValue,
  type ReadingGoalMetric,
} from "@/entities/reading-goal";

import type { RequestUpdateReadingGoalDTO } from "../api";
import type { UpdateReadingGoalFormValues } from "../model";

export const toUpdateReadingGoalRequest = (
  metric: ReadingGoalMetric,
  { targetValue }: UpdateReadingGoalFormValues,
): RequestUpdateReadingGoalDTO => ({
  targetValue: toReadingGoalTargetValue(metric, targetValue),
});
