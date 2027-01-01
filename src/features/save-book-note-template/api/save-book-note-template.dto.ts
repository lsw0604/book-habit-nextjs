/** `POST /api/book-note/custom-templates` 바디(`CreateCustomBookNoteTemplateDto`). */
export interface RequestCreateBookNoteTemplateDTO {
  name: string;
  /** 배열 순서가 화면 순서다. */
  sections: { label: string; prompt: string }[];
}
