import { expect, it } from "vitest";

import { describeTextLimit } from "./describe-text-limit";

const LIMIT = 500;

it.each([
  { length: 0, state: "ok", message: null },
  { length: 449, state: "ok", message: null },
  { length: 450, state: "near", message: "50자 남았어요" },
  { length: 500, state: "near", message: "0자 남았어요" },
  { length: 524, state: "over", message: "24자를 줄여주세요" },
])("500자 가운데 $length자면 $state이다", ({ length, state, message }) => {
  expect(describeTextLimit("가".repeat(length), LIMIT)).toEqual({
    length,
    state,
    message,
  });
});

it("저장할 때 떼어 내는 앞뒤 공백은 세지 않는다", () => {
  expect(describeTextLimit(`  ${"가".repeat(500)}\n\n`, LIMIT)).toMatchObject({
    length: 500,
    state: "near",
  });
});

it("천 단위에 쉼표를 넣는다", () => {
  expect(describeTextLimit("가".repeat(4200), 3000).message).toBe(
    "1,200자를 줄여주세요",
  );
});
