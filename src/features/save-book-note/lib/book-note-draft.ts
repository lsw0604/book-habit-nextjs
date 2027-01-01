import type { BookNote, BookNoteTemplateId } from "@/entities/book-note";

import type { BookNoteDraft } from "../model";

/**
 * 쓰던 노트를 이 탭에 맡아 둔다. 자동 임시 저장이 아니라 기록법 페이지를 오가는 동안만 쓰고,
 * 되살리면 호출부가 지운다. 메모리에 두면 그 페이지를 새로고침할 때 사라진다.
 */
const STORAGE_KEY = "book-note-draft";

type StoredDraft = Omit<BookNoteDraft, "openedNote"> & {
  openedNote: (Omit<BookNote, "updatedAt"> & { updatedAt: string }) | null;
};

/** 하나만 둔다. 앞서 맡긴 것은 덮어쓴다. */
export const keepBookNoteDraft = (draft: BookNoteDraft): void =>
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(draft));

/** 이 책의 것이 없거나 읽을 수 없으면 `null`. 읽어도 지우지 않는다. */
export const readBookNoteDraft = (myBookId: number): BookNoteDraft | null => {
  try {
    const stored: StoredDraft | null = JSON.parse(
      sessionStorage.getItem(STORAGE_KEY) ?? "null",
    );
    if (stored?.myBookId !== myBookId) return null;

    const { openedNote } = stored;
    return {
      ...stored,
      openedNote: openedNote && {
        ...openedNote,
        updatedAt: new Date(openedNote.updatedAt),
      },
    };
  } catch {
    return null;
  }
};

/** 맡아 둔 노트의 기록법만 바꾼다. 맡아 둔 것이 없으면 아무 일도 하지 않는다. */
export const selectBookNoteDraftTemplate = (
  myBookId: number,
  templateId: BookNoteTemplateId,
): void => {
  const draft = readBookNoteDraft(myBookId);
  if (!draft) return;

  keepBookNoteDraft({ ...draft, input: { ...draft.input, templateId } });
};

/** `myBookId`를 주면 그 책의 것만, 생략하면 무조건 지운다. */
export const removeBookNoteDraft = (myBookId?: number): void => {
  if (myBookId !== undefined && !readBookNoteDraft(myBookId)) return;

  sessionStorage.removeItem(STORAGE_KEY);
};
