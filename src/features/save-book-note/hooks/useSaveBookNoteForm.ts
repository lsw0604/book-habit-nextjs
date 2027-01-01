"use client";

import { useMemo } from "react";

import type { BookNote } from "@/entities/book-note";
import { useFormWithSchema } from "@/shared/hooks";

import { getSaveBookNoteInput } from "../lib";
import {
  createSaveBookNoteSchema,
  type BookNoteTemplateOption,
} from "../model";

export const useSaveBookNoteForm = (
  options: readonly BookNoteTemplateOption[],
  note: BookNote | null,
) => {
  const schema = useMemo(() => createSaveBookNoteSchema(options), [options]);

  return useFormWithSchema(schema, {
    defaultValues: getSaveBookNoteInput(options, note),
  });
};
