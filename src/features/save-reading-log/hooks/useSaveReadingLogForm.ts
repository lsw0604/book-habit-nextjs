"use client";

import { useMemo } from "react";

import type { ReadingLogSummary } from "@/entities/reading-log";
import { useFormWithSchema } from "@/shared/hooks";

import { getEditReadingLogInput, getNewReadingLogInput } from "../lib";
import { createSaveReadingLogSchema } from "../model";

interface UseSaveReadingLogFormOptions {
  currentPage: number;
  totalPage: number | null;
  log?: ReadingLogSummary;
}

export const useSaveReadingLogForm = ({
  currentPage,
  totalPage,
  log,
}: UseSaveReadingLogFormOptions) => {
  const schema = useMemo(
    () => createSaveReadingLogSchema({ totalPage }),
    [totalPage],
  );

  return useFormWithSchema(schema, {
    defaultValues: log
      ? getEditReadingLogInput(log)
      : getNewReadingLogInput({ currentPage, totalPage }),
  });
};
