/** 기록법. 이름, 설명, 칸 구성은 여기 적지 않고 템플릿 조회로 받는다. */
export type BookNoteTemplateKey =
  "ONE_SENTENCE" | "BON_KKAE_JEOK" | "KWL" | "THREE_TWO_ONE" | "FREE";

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
  template: BookNoteTemplateKey;
  name: string;
  description: string;
  /** 처음 쓰는 사람에게 권하는 기록법인지. */
  recommended: boolean;
  sections: BookNoteTemplateSection[];
}

export interface BookNoteSection {
  key: string;
  label: string;
  /** 아직 쓰지 않았으면 빈 문자열. */
  content: string;
}

/** 책 한 권에 하나뿐인 노트. 그래서 자체 ID가 없고 `myBookId`로 찾는다. */
export interface BookNote {
  myBookId: number;
  template: BookNoteTemplateKey;
  /** 기록법이 정한 순서. 쓰지 않은 칸도 들어 있다. */
  sections: BookNoteSection[];
  updatedAt: Date;
}
