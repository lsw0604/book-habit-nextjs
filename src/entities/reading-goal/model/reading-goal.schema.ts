import { z } from "zod";

/**
 * 목표 값 입력칸. 인풋은 문자열을 들고 있다가 제출할 때 숫자가 된다.
 *
 * 만들기와 수정 폼이 같은 칸을 쓰는데 두 feature는 서로 참조할 수 없어 여기에 둔다.
 * 단위는 입력 단위 그대로다. 서버 단위로 바꾸는 건 `toReadingGoalTargetValue`의 몫이다.
 */
export const readingGoalTargetValueSchema = z
  .string()
  .trim()
  .min(1, { message: "목표 값을 입력해주세요." })
  .regex(/^\d+$/, { message: "숫자만 입력해주세요." })
  .transform(Number)
  .refine((value) => value > 0, { message: "1 이상이어야 해요." });
