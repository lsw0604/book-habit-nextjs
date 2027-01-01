/** 이 비율부터 얼마나 남았는지 알린다(DESIGN.md Textarea). */
const NEAR_RATIO = 0.9;

export interface TextLimit {
  length: number;
  state: "ok" | "near" | "over";
  /** 칸 아래에 보일 안내. 여유가 있으면 `null`이다. */
  message: string | null;
}

/**
 * 글자 수 제한까지 얼마나 남았는지. 앞뒤 공백은 저장할 때 떼어 내므로 세지 않는다. 세면
 * 저장할 수 있는 글을 넘쳤다고 안내하게 된다. 폼이 글자를 다르게 세면 `countText`로 맞춘다.
 */
export const describeTextLimit = (
  text: string,
  limit: number,
  countText: (text: string) => number = (value) => value.length,
): TextLimit => {
  const length = countText(text.trim());

  if (length > limit) {
    const excess = (length - limit).toLocaleString("ko-KR");
    return { length, state: "over", message: `${excess}자를 줄여주세요` };
  }
  if (length >= limit * NEAR_RATIO) {
    const remaining = (limit - length).toLocaleString("ko-KR");
    return { length, state: "near", message: `${remaining}자 남았어요` };
  }

  return { length, state: "ok", message: null };
};
