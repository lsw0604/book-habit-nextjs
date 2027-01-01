import {
  getBookNoteTemplateId,
  toCustomBookNoteTemplateId,
  type BookNote,
  type BookNoteTemplate,
  type BookNoteTemplateSection,
  type CustomBookNoteTemplate,
} from "@/entities/book-note";

import type { BookNoteTemplateOption } from "../model";

interface TemplateSources {
  builtIn: readonly BookNoteTemplate[];
  custom: readonly CustomBookNoteTemplate[];
  /** 지금 노트. 지운 기록법과 뺀 칸은 여기에만 남아 있다. */
  note: BookNote | null;
}

const toActiveSections = (sections: readonly BookNoteTemplateSection[]) =>
  sections.map((section) => ({ ...section, removed: false }));

/** 내 기록법, 기본 기록법 순으로 폼이 고를 목록을 만든다. */
export const toBookNoteTemplateOptions = ({
  builtIn,
  custom,
  note,
}: TemplateSources): BookNoteTemplateOption[] => {
  const options: BookNoteTemplateOption[] = [
    ...custom.map(({ id, name, description, sections }) => ({
      id: toCustomBookNoteTemplateId(id),
      template: "CUSTOM" as const,
      customTemplateId: id,
      name,
      description,
      recommended: false,
      deleted: false,
      sections: toActiveSections(sections),
    })),
    ...builtIn.map((template) => ({
      ...template,
      id: template.template,
      customTemplateId: null,
      deleted: false,
      sections: toActiveSections(template.sections),
    })),
  ];
  if (!note) return options;

  const noteTemplateId = getBookNoteTemplateId(note);
  const current = options.find(({ id }) => id === noteTemplateId);

  if (current) {
    const keys = new Set(current.sections.map(({ key }) => key));
    // 서버의 `removed`가 아니라 목록과 비교한다. 기록법을 막 고쳤으면 노트에는 아직
    // 빼기 전의 값이 남아 있다.
    const removed = note.sections.filter(
      ({ key, content }) => !keys.has(key) && content !== "",
    );
    current.sections.push(
      ...removed.map((section) => ({ ...section, removed: true })),
    );
  } else if (note.customTemplate) {
    options.splice(custom.length, 0, {
      id: noteTemplateId,
      template: note.template,
      customTemplateId: note.customTemplate.id,
      name: note.customTemplate.name,
      description: "",
      recommended: false,
      deleted: true,
      sections: note.sections,
    });
  }

  return options;
};
