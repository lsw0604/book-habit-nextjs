import { normalizedDate } from "@/shared/lib";

import type { BookNoteDTO } from "../api";
import type { BookNote } from "../model";

export const toBookNoteViewModel = (dto: BookNoteDTO): BookNote => ({
  myBookId: dto.myBookId,
  template: dto.template,
  customTemplate: dto.customTemplate,
  sections: dto.sections,
  updatedAt: normalizedDate(dto.updatedAt),
});

/** 모듈 레벨에 둬 참조를 고정한다. `null`은 "아직 안 씀"이라 그대로 넘긴다. */
export const selectBookNote = (dto: BookNoteDTO | null): BookNote | null =>
  dto ? toBookNoteViewModel(dto) : null;
