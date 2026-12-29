"use client";

import { useMemo } from "react";

import type { Quote } from "@/entities/quote";
import { useFormWithSchema } from "@/shared/hooks";

import { getEditQuoteInput, getNewQuoteInput } from "../lib";
import { createSaveQuoteSchema } from "../model";

interface UseSaveQuoteFormOptions {
  currentPage: number;
  totalPage: number | null;
  quote?: Quote;
}

export const useSaveQuoteForm = ({
  currentPage,
  totalPage,
  quote,
}: UseSaveQuoteFormOptions) => {
  const schema = useMemo(
    () => createSaveQuoteSchema({ totalPage }),
    [totalPage],
  );

  return useFormWithSchema(schema, {
    defaultValues: quote
      ? getEditQuoteInput(quote)
      : getNewQuoteInput({ currentPage }),
  });
};
