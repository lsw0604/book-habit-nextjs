"use client";

import { useMemo } from "react";

import type { BookNote } from "@/entities/book-note";
import { useFormWithSchema } from "@/shared/hooks";

import { getSaveBookNoteInput } from "../lib";
import {
  createSaveBookNoteSchema,
  type BookNoteTemplateOption,
  type SaveBookNoteFormInput,
} from "../model";

export const useSaveBookNoteForm = (
  options: readonly BookNoteTemplateOption[],
  note: BookNote | null,
  draftInput?: SaveBookNoteFormInput,
) => {
  const schema = useMemo(() => createSaveBookNoteSchema(options), [options]);

  return useFormWithSchema(schema, {
    defaultValues: getSaveBookNoteInput(options, note, draftInput),
  });
};
