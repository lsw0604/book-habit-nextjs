import type { ReadingGoalDTO } from "../api";
import type { ReadingGoal } from "../model";
import {
  formatReadingGoalPeriod,
  formatReadingGoalValue,
} from "./reading-goal.formatter";

export const toReadingGoalViewModel = (dto: ReadingGoalDTO): ReadingGoal => ({
  id: dto.id,
  year: dto.year,
  month: dto.month,
  metric: dto.metric,
  targetValue: dto.targetValue,
  periodLabel: formatReadingGoalPeriod(dto.year, dto.month),
  targetLabel: formatReadingGoalValue(dto.metric, dto.targetValue),
});
