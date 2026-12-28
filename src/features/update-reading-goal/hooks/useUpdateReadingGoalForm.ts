"use client";

import { useFormWithSchema } from "@/shared/hooks";

import { updateReadingGoalSchema } from "../model";

/** @param initialValue 입력 단위로 바꾼 지금 목표 값 */
export const useUpdateReadingGoalForm = (initialValue: number) =>
  useFormWithSchema(updateReadingGoalSchema, {
    defaultValues: { targetValue: String(initialValue) },
  });
