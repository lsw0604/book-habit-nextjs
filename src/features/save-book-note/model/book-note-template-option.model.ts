import type {
  BookNoteTemplateId,
  BookNoteTemplateKey,
  BookNoteTemplateSection,
} from "@/entities/book-note";

/** 폼에서 고를 수 있는 기록법. 기본 기록법과 내 기록법을 같은 모양으로 맞춘 것이다. */
export interface BookNoteTemplateOption {
  id: BookNoteTemplateId;
  template: BookNoteTemplateKey;
  /** 기본 기록법이면 `null`. */
  customTemplateId: number | null;
  name: string;
  description: string;
  recommended: boolean;
  /** 지운 기록법. 그것으로 쓴 노트에서만 나온다. */
  deleted: boolean;
  /** `removed`는 기록법에서 뺐지만 이 노트에 글이 있어 남은 칸이다. */
  sections: (BookNoteTemplateSection & { removed: boolean })[];
}
