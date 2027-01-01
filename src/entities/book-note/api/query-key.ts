import { createQueryKeys } from "@lukemorales/query-key-factory";

export const bookNoteQueryKeys = createQueryKeys("book-note", {
  templates: null,
  customTemplates: null,
  /** 책마다 노트가 하나라 서재 항목이 곧 노트의 식별자다. */
  byMyBook: (myBookId: number) => ({
    queryKey: [myBookId],
  }),
});
