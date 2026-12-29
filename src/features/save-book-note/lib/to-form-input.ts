import type { BookNote, BookNoteTemplate } from "@/entities/book-note";

import type { SaveBookNoteFormInput } from "../model";

/**
 * 폼의 초깃값. 처음 쓸 때는 서버가 권하는 기록법에서 시작한다.
 *
 * @param templates 비어 있지 않다고 가정한다(호출부가 먼저 확인한다).
 */
export const getSaveBookNoteInput = (
  templates: readonly BookNoteTemplate[],
  note: BookNote | null,
): SaveBookNoteFormInput => {
  const { template } =
    templates.find((candidate) => candidate.template === note?.template) ??
    templates.find(({ recommended }) => recommended) ??
    templates[0];

  // 고르지 않은 기록법의 칸도 빈 문자열로 채워 둔다. 없으면 바꿔 고른 순간 입력칸이
  // 값 없는 상태로 시작한다.
  const emptyContents = templates.flatMap(({ sections }) =>
    sections.map(({ key }) => [key, ""]),
  );
  const writtenContents =
    note?.sections.map(({ key, content }) => [key, content]) ?? [];

  return {
    template,
    contents: Object.fromEntries([...emptyContents, ...writtenContents]),
  };
};
