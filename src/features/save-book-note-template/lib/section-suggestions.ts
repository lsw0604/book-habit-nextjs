/** 눌러서 담는 칸. 담은 뒤 고쳐 쓸 수 있으므로 어느 책에나 맞는 질문으로 둔다. */
export const SECTION_SUGGESTIONS = [
  { label: "인물", prompt: "누가 가장 마음에 남았나요?" },
  { label: "장면", prompt: "어떤 장면이 자꾸 떠오르나요?" },
  { label: "문체", prompt: "문장의 느낌은 어땠나요?" },
  { label: "줄거리", prompt: "어떤 이야기였나요?" },
  { label: "질문", prompt: "읽고 나서 무엇이 궁금해졌나요?" },
  { label: "추천", prompt: "누구에게 권하고 싶나요?" },
] as const;

export type SectionSuggestion = (typeof SECTION_SUGGESTIONS)[number];
