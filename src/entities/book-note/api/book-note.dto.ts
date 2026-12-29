import type { BookNoteTemplate, BookNoteTemplateKey } from "../model";

/** `GET /api/book-note/templates` 아이템(`BookNoteTemplateResponseDto`). 변환할 값이 없다. */
export type BookNoteTemplateDTO = BookNoteTemplate;

export interface BookNoteSectionDTO {
  key: string;
  label: string;
  content: string;
  /** 이 칸을 마지막으로 쓴 시각. 쓰지 않았으면 `null`. */
  updatedAt: string | null;
}

/** 노트 조회와 저장의 응답(`BookNoteResponseDto`). */
export interface BookNoteDTO {
  myBookId: number;
  template: BookNoteTemplateKey;
  sections: BookNoteSectionDTO[];
  createdAt: string;
  updatedAt: string;
}
