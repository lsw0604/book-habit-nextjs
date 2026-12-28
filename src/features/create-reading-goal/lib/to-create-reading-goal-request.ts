import { toReadingGoalTargetValue } from "@/entities/reading-goal";

import type { RequestCreateReadingGoalDTO } from "../api";
import { YEARLY_PERIOD, type CreateReadingGoalFormValues } from "../model";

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
  targetValue: toReadingGoalTargetValue(metric, targetValue),
});
