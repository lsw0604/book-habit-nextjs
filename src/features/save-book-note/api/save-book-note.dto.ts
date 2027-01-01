import type { BookNoteTemplateKey } from "@/entities/book-note";

/** `PUT /api/book-note/by-my-book/{myBookId}` 바디(`UpsertBookNoteDto`). */
export interface RequestSaveBookNoteDTO {
  template: BookNoteTemplateKey;
  /** `CUSTOM`이면 필수이고, 아니면 보낼 수 없다(400). */
  customTemplateId?: number;
  /** 보낸 칸만 바뀐다. 빈 문자열을 보낸 칸은 비워진다. */
  sections: { key: string; content: string }[];
}
