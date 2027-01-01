import type {
  BookNoteSection,
  BookNoteTemplate,
  BookNoteTemplateKey,
  CustomBookNoteTemplate,
} from "../model";

/** `GET /api/book-note/templates` 아이템(`BookNoteTemplateResponseDto`). 변환할 값이 없다. */
export type BookNoteTemplateDTO = BookNoteTemplate;

/** `GET /api/book-note/custom-templates` 아이템(`CustomBookNoteTemplateResponseDto`). */
export type CustomBookNoteTemplateDTO = CustomBookNoteTemplate;

export interface BookNoteSectionDTO extends BookNoteSection {
  /** 이 칸을 마지막으로 쓴 시각. 쓰지 않았으면 `null`. */
  updatedAt: string | null;
}

/** 노트 조회와 저장의 응답(`BookNoteResponseDto`). */
export interface BookNoteDTO {
  myBookId: number;
  template: BookNoteTemplateKey;
  /** `template`이 `CUSTOM`이 아니면 `null`. */
  customTemplate: { id: number; name: string; deleted: boolean } | null;
  sections: BookNoteSectionDTO[];
  createdAt: string;
  updatedAt: string;
}
