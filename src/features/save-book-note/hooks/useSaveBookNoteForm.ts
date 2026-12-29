"use client";

import { useMemo } from "react";

import type { BookNote, BookNoteTemplate } from "@/entities/book-note";
import { useFormWithSchema } from "@/shared/hooks";

import { getSaveBookNoteInput } from "../lib";
import { createSaveBookNoteSchema } from "../model";

export const useSaveBookNoteForm = (
  templates: readonly BookNoteTemplate[],
  note: BookNote | null,
) => {
  const schema = useMemo(
    () => createSaveBookNoteSchema(templates),
    [templates],
  );

  return useFormWithSchema(schema, {
    defaultValues: getSaveBookNoteInput(templates, note),
  });
};
