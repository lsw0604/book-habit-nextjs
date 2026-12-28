import { expect, it } from "vitest";

import { formatReadingGoalName } from "./reading-goal.formatter";

it("연간 목표는 연간이라고 밝힌다", () => {
  expect(
    formatReadingGoalName({ year: 2026, month: null, metric: "MINUTES" }),
  ).toBe("2026년 연간 독서 시간 목표");
});

it("월간 목표는 몇 월인지 밝힌다", () => {
  expect(
    formatReadingGoalName({ year: 2026, month: 3, metric: "BOOK_COUNT" }),
  ).toBe("2026년 3월 읽은 책 목표");
});
