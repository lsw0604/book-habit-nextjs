import type { RequestCreateBookNoteTemplateDTO } from "../api";
import type { SaveBookNoteTemplateFormValues } from "../model";

export const toCreateBookNoteTemplateRequest = ({
  name,
  sections,
}: SaveBookNoteTemplateFormValues): RequestCreateBookNoteTemplateDTO => ({
  name,
  sections: sections.map(({ label, prompt }) => ({ label, prompt })),
});
