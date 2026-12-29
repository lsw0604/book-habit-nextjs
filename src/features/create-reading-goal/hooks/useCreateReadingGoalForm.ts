"use client";

import { useFormWithSchema } from "@/shared/hooks";

import {
  createReadingGoalSchema,
  getDefaultCreateReadingGoal,
  type CreateReadingGoalFormInput,
} from "../model";

export const useCreateReadingGoalForm = (
  initialValue: Partial<CreateReadingGoalFormInput> = {},
) =>
  useFormWithSchema(createReadingGoalSchema, {
    defaultValues: { ...getDefaultCreateReadingGoal(), ...initialValue },
  });
