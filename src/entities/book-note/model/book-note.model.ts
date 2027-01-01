/** 기본 기록법. 이름, 설명, 칸 구성은 여기 적지 않고 템플릿 조회로 받는다. */
export type BuiltInBookNoteTemplateKey =
  "ONE_SENTENCE" | "BON_KKAE_JEOK" | "KWL" | "THREE_TWO_ONE" | "FREE";

/** 내 기록법은 모두 `CUSTOM`이라 이것만으로는 구분되지 않는다. */
export type BookNoteTemplateKey = BuiltInBookNoteTemplateKey | "CUSTOM";

/** 기록법 하나를 가리키는 값. 내 기록법은 `CUSTOM:12`처럼 ID를 붙인다. */
export type BookNoteTemplateId =
  BuiltInBookNoteTemplateKey | `CUSTOM:${number}`;

/** 기록법이 정한 입력칸 하나. `key`는 기록법끼리도 겹치지 않는다. */
export interface BookNoteTemplateSection {
  key: string;
  label: string;
  /** 입력칸 위에 보여줄 질문. */
  prompt: string;
  placeholder: string;
  maxLength: number;
}

export interface BookNoteTemplate {
  template: BuiltInBookNoteTemplateKey;
  name: string;
  description: string;
  /** 처음 쓰는 사람에게 권하는 기록법인지. */
  recommended: boolean;
  sections: BookNoteTemplateSection[];
}

/** 서버가 정한 한 사람의 내 기록법 상한. */
export const CUSTOM_BOOK_NOTE_TEMPLATE_MAX_COUNT = 20;
export const CUSTOM_BOOK_NOTE_TEMPLATE_LIMIT_MESSAGE = `${CUSTOM_BOOK_NOTE_TEMPLATE_MAX_COUNT}개까지 만들 수 있어요. 안 쓰는 기록법을 지워주세요.`;

/** 사용자가 만든 기록법. */
export interface CustomBookNoteTemplate {
  id: number;
  name: string;
  /** 없으면 빈 문자열. */
  description: string;
  sections: BookNoteTemplateSection[];
}

export interface BookNoteSection extends BookNoteTemplateSection {
  /** 아직 쓰지 않았으면 빈 문자열. */
  content: string;
  /** 기록법에서 뺀 칸. 글이 있을 때만 노트에 남는다. */
  removed: boolean;
}

/** 책 한 권에 하나뿐인 노트. 그래서 자체 ID가 없고 `myBookId`로 찾는다. */
export interface BookNote {
  myBookId: number;
  template: BookNoteTemplateKey;
  /** 내 기록법으로 썼을 때만 있다. 지운 기록법이면 목록 조회에는 없다. */
  customTemplate: { id: number; name: string; deleted: boolean } | null;
  /** 기록법이 정한 순서. 쓰지 않은 칸도 들어 있다. */
  sections: BookNoteSection[];
  updatedAt: Date;
}
