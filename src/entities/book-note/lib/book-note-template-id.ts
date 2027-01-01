import type { BookNote, BookNoteTemplateId } from "../model";

export const toCustomBookNoteTemplateId = (id: number): BookNoteTemplateId =>
  `CUSTOM:${id}`;

/**
 * 노트가 쓰는 기록법의 식별자.
 *
 * @throws 내 기록법인데 `customTemplate`이 없을 때. 서버가 둘의 짝을 지키므로 생기지 않는다.
 *   조용히 다른 기록법으로 보면 저장할 때 쓴 글이 지워진다.
 */
export const getBookNoteTemplateId = ({
  template,
  customTemplate,
}: Pick<BookNote, "template" | "customTemplate">): BookNoteTemplateId => {
  if (template !== "CUSTOM") return template;
  if (!customTemplate) throw new Error("내 기록법의 정보가 없는 노트입니다.");

  return toCustomBookNoteTemplateId(customTemplate.id);
};
