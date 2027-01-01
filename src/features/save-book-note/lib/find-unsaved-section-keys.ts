import type { BookNote, CustomBookNoteTemplate } from "@/entities/book-note";

import type { SaveBookNoteFormInput } from "../model";

/**
 * 기록법의 칸 가운데, 기록법에서 빼거나 지우면 쓰던 글이 사라지는 칸.
 * 저장된 글이 있는 칸은 빼도 노트에 남으므로 넣지 않는다.
 */
export const findUnsavedSectionKeys = (
  { id, sections }: CustomBookNoteTemplate,
  note: BookNote | null,
  contents: SaveBookNoteFormInput["contents"],
): string[] => {
  const savedKeys =
    note?.customTemplate?.id === id
      ? note.sections
          .filter(({ content }) => content !== "")
          .map(({ key }) => key)
      : [];

  return sections
    .map(({ key }) => key)
    .filter((key) => !savedKeys.includes(key) && contents[key]?.trim());
};
