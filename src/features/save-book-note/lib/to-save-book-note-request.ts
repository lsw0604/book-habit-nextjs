import type { BookNote, BookNoteTemplate } from "@/entities/book-note";

import type { RequestSaveBookNoteDTO } from "../api";
import type { SaveBookNoteFormValues } from "../model";

/**
 * 저장할 칸만 골라 요청을 만든다. 바뀐 것이 없으면 `null`이다.
 *
 * 고치지 않은 칸까지 보내면 서버가 그 칸의 수정 시각도 바꾼다. 기록법을 바꿨으면 서버가
 * 기존 칸을 모두 지우므로 비교하지 않고 채운 칸을 전부 보낸다.
 *
 * @param note 폼을 열 때의 노트. 그 뒤에 다시 불러온 값과 비교하면, 다른 기기에서 고친
 *   칸이 "바뀐 칸"으로 잡혀 옛 내용으로 덮인다.
 */
export const toSaveBookNoteRequest = (
  { template, contents }: SaveBookNoteFormValues,
  templates: readonly BookNoteTemplate[],
  note: BookNote | null,
): RequestSaveBookNoteDTO | null => {
  const keys =
    templates
      .find((candidate) => candidate.template === template)
      ?.sections.map(({ key }) => key) ?? [];
  const sections = keys.map((key) => ({ key, content: contents[key] ?? "" }));

  if (note?.template !== template) {
    return {
      template,
      sections: sections.filter(({ content }) => content !== ""),
    };
  }

  const saved = new Map(
    note.sections.map(({ key, content }) => [key, content.trim()]),
  );
  const changed = sections.filter(
    ({ key, content }) => content !== (saved.get(key) ?? ""),
  );

  return changed.length > 0 ? { template, sections: changed } : null;
};
