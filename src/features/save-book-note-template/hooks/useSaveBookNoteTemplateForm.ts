"use client";

import { useFormWithSchema } from "@/shared/hooks";

import { getNewBookNoteTemplateInput } from "../lib";
import { saveBookNoteTemplateSchema } from "../model";

export const useSaveBookNoteTemplateForm = () =>
  useFormWithSchema(saveBookNoteTemplateSchema, {
    defaultValues: getNewBookNoteTemplateInput(),
  });
