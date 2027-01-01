import type { CustomBookNoteTemplate } from "@/entities/book-note";

import type { RequestUpdateBookNoteTemplateDTO } from "../api";
import type { SaveBookNoteTemplateFormValues } from "../model";

/** 바뀐 것이 없으면 `null`이다. 하나라도 바뀌면 서버가 전체 교체를 하므로 전부 보낸다. */
export const toUpdateBookNoteTemplateRequest = (
  { name, sections }: SaveBookNoteTemplateFormValues,
  template: CustomBookNoteTemplate,
): RequestUpdateBookNoteTemplateDTO | null => {
  const isSame =
    name === template.name &&
    sections.length === template.sections.length &&
    sections.every(({ sectionKey, label, prompt }, index) => {
      const original = template.sections[index];
      return (
        sectionKey === original.key &&
        label === original.label &&
        prompt === original.prompt
      );
    });
  if (isSame) return null;

  return {
    name,
    // 입력받지 않지만, 빼고 보내면 서버가 빈 문자열로 바꾼다.
    description: template.description,
    sections: sections.map(({ sectionKey, label, prompt }) =>
      sectionKey === null
        ? { label, prompt }
        : { key: sectionKey, label, prompt },
    ),
  };
};
