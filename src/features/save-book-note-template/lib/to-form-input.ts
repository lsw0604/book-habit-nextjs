import type { CustomBookNoteTemplate } from "@/entities/book-note";

import type { SaveBookNoteTemplateFormInput } from "../model";

export const EMPTY_SECTION: SaveBookNoteTemplateFormInput["sections"][number] =
  { sectionKey: null, label: "", prompt: "" };

export const getNewBookNoteTemplateInput =
  (): SaveBookNoteTemplateFormInput => ({
    name: "",
    sections: [EMPTY_SECTION],
  });

export const getEditBookNoteTemplateInput = ({
  name,
  sections,
}: CustomBookNoteTemplate): SaveBookNoteTemplateFormInput => ({
  name,
  sections: sections.map(({ key, label, prompt }) => ({
    sectionKey: key,
    label,
    prompt,
  })),
});
