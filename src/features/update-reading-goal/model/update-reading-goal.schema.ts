import { z } from "zod";

import { readingGoalTargetValueSchema } from "@/entities/reading-goal";

export const updateReadingGoalSchema = z.object({
  targetValue: readingGoalTargetValueSchema,
});

export type UpdateReadingGoalFormInput = z.input<typeof updateReadingGoalSchema>;
export type UpdateReadingGoalFormValues = z.output<
  typeof updateReadingGoalSchema
>;
