import { getBookNoteTemplateId, type BookNote } from "@/entities/book-note";

import type { RequestSaveBookNoteDTO } from "../api";
import type { BookNoteTemplateOption, SaveBookNoteFormValues } from "../model";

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
  { templateId, contents }: SaveBookNoteFormValues,
  options: readonly BookNoteTemplateOption[],
  note: BookNote | null,
): RequestSaveBookNoteDTO | null => {
  const option = options.find(({ id }) => id === templateId);
  // 고른 기록법이 목록에 있는지는 스키마가 먼저 확인한다.
  if (!option) return null;

  const { template, customTemplateId } = option;
  const target =
    customTemplateId === null ? { template } : { template, customTemplateId };
  const sections = option.sections.map(({ key }) => ({
    key,
    content: contents[key] ?? "",
  }));

  if (!note || getBookNoteTemplateId(note) !== templateId) {
    return {
      ...target,
      sections: sections.filter(({ content }) => content !== ""),
    };
  }

  const saved = new Map(
    note.sections.map(({ key, content }) => [key, content.trim()]),
  );
  const changed = sections.filter(
    ({ key, content }) => content !== (saved.get(key) ?? ""),
  );

  return changed.length > 0 ? { ...target, sections: changed } : null;
};
