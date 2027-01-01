"use client";

import type { CustomBookNoteTemplate } from "@/entities/book-note";
import { useFormWithSchema } from "@/shared/hooks";

import {
  getEditBookNoteTemplateInput,
  getNewBookNoteTemplateInput,
} from "../lib";
import { saveBookNoteTemplateSchema } from "../model";

export const useSaveBookNoteTemplateForm = (
  template?: CustomBookNoteTemplate,
) =>
  useFormWithSchema(saveBookNoteTemplateSchema, {
    defaultValues: template
      ? getEditBookNoteTemplateInput(template)
      : getNewBookNoteTemplateInput(),
  });
