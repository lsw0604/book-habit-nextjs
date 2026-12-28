"use client";

import { useFormWithSchema } from "@/shared/hooks";

import {
  createReadingGoalSchema,
  getDefaultCreateReadingGoal,
} from "../model";

export const useCreateReadingGoalForm = () =>
  useFormWithSchema(createReadingGoalSchema, {
    defaultValues: getDefaultCreateReadingGoal(),
    resetOnSubmit: true,
  });
