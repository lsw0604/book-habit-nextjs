import { expect, it } from "vitest";

import { readingGoalTargetValueSchema } from "./reading-goal.schema";

const parse = (input: string) => readingGoalTargetValueSchema.safeParse(input);

/** 폼은 첫 오류만 보여준다. */
const firstError = (input: string) => parse(input).error?.issues[0]?.message;

it.each([
  ["1", 1],
  [" 20 ", 20],
])("'%s'은 통과하고 숫자로 바뀐다", (input, expected) => {
  expect(parse(input).data).toBe(expected);
});

it.each(["", "  "])("비어 있으면 입력하라고 안내한다('%s')", (input) => {
  expect(firstError(input)).toBe("목표 값을 입력해주세요.");
});

it("0은 거부한다", () => {
  expect(firstError("0")).toBe("1 이상이어야 해요.");
});

it.each(["1.5", "-3", "1e2"])("%s은 거부한다", (input) => {
  expect(firstError(input)).toBe("숫자만 입력해주세요.");
});
