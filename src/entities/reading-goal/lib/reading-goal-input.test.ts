import { describe, expect, it } from "vitest";

import {
  toReadingGoalInputValue,
  toReadingGoalTargetValue,
} from "./reading-goal-input";

describe("입력값을 서버 값으로", () => {
  it("10시간은 600분이 된다", () => {
    expect(toReadingGoalTargetValue("MINUTES", 10)).toBe(600);
  });

  it.each(["BOOK_COUNT", "PAGE_COUNT"] as const)("%s는 그대로다", (metric) => {
    expect(toReadingGoalTargetValue(metric, 10)).toBe(10);
  });
});

describe("서버 값을 입력값으로", () => {
  it.each([
    [600, 10],
    [90, 2],
    [80, 1],
  ])("%i분은 반올림해 %i시간이다", (minutes, hours) => {
    expect(toReadingGoalInputValue("MINUTES", minutes)).toBe(hours);
  });

  // 0으로 채우면 폼이 자기 초기값을 거부한다.
  it("30분이 안 돼도 최소 1시간이다", () => {
    expect(toReadingGoalInputValue("MINUTES", 20)).toBe(1);
  });

  it.each(["BOOK_COUNT", "PAGE_COUNT"] as const)("%s는 그대로다", (metric) => {
    expect(toReadingGoalInputValue(metric, 90)).toBe(90);
  });
});
