/** `POST /api/book-note/custom-templates` 바디(`CreateCustomBookNoteTemplateDto`). */
export interface RequestCreateBookNoteTemplateDTO {
  name: string;
  /** 배열 순서가 화면 순서다. */
  sections: { label: string; prompt: string }[];
}

/**
 * `PUT /api/book-note/custom-templates/{id}` 바디(`UpdateCustomBookNoteTemplateDto`).
 * 전체 교체라 빠진 칸은 기록법에서 빠지고, 빠진 `description`은 빈 문자열이 된다.
 */
export interface RequestUpdateBookNoteTemplateDTO {
  name: string;
  description: string;
  /** `key`가 없으면 새 칸이다. `null`은 받지 않는다(400). */
  sections: { key?: string; label: string; prompt: string }[];
}
