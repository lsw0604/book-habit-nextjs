import type { SaveBookNoteTemplateFormInput } from "../model";

export const EMPTY_SECTION: SaveBookNoteTemplateFormInput["sections"][number] =
  { sectionKey: null, label: "", prompt: "" };

export const getNewBookNoteTemplateInput =
  (): SaveBookNoteTemplateFormInput => ({
    name: "",
    sections: [EMPTY_SECTION],
  });
