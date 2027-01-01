import { getBookNoteTemplateId, type BookNote } from "@/entities/book-note";

import type { BookNoteTemplateOption, SaveBookNoteFormInput } from "../model";

/**
 * 폼을 열 때 골라 둘 기록법. 처음 쓸 때는 서버가 권하는 기록법에서 시작한다.
 *
 * @param options 비어 있지 않다고 가정한다(호출부가 먼저 확인한다).
 */
export const getInitialTemplateId = (
  options: readonly BookNoteTemplateOption[],
  note: BookNote | null,
) => {
  const noteTemplateId = note && getBookNoteTemplateId(note);
  const { id } =
    options.find((option) => option.id === noteTemplateId) ??
    options.find(({ recommended }) => recommended) ??
    options[0];

  return id;
};

/**
 * 폼의 초깃값.
 *
 * @param draftInput 다른 화면에 다녀오기 전에 쓰던 값. 저장된 글 위에 덮는다.
 */
export const getSaveBookNoteInput = (
  options: readonly BookNoteTemplateOption[],
  note: BookNote | null,
  draftInput?: SaveBookNoteFormInput,
): SaveBookNoteFormInput => {
  // 고르지 않은 기록법의 칸도 빈 문자열로 채워 둔다. 없으면 바꿔 고른 순간 입력칸이
  // 값 없는 상태로 시작한다.
  const emptyContents = options.flatMap(({ sections }) =>
    sections.map(({ key }) => [key, ""]),
  );
  const writtenContents =
    note?.sections.map(({ key, content }) => [key, content]) ?? [];

  return {
    // 다녀온 사이 지워진 기록법이면 처음 여는 것처럼 고른다.
    templateId:
      options.find(({ id }) => id === draftInput?.templateId)?.id ??
      getInitialTemplateId(options, note),
    contents: {
      ...Object.fromEntries([...emptyContents, ...writtenContents]),
      ...draftInput?.contents,
    },
  };
};
