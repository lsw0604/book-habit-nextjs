import type { BookNote } from "@/entities/book-note";

import type { SaveBookNoteFormInput } from "./save-book-note.schema";

/** 다른 화면에 다녀오는 동안 맡아 두는, 아직 저장하지 않은 노트. */
export interface BookNoteDraft {
  myBookId: number;
  /** 폼을 열 때의 노트. 돌아와 저장할 때도 이 노트와 비교한다(`toSaveBookNoteRequest` 참고). */
  openedNote: BookNote | null;
  input: SaveBookNoteFormInput;
}
