import { expect, it } from "vitest";

import { YEARLY_PERIOD } from "../model";
import { toCreateReadingGoalRequest } from "./to-create-reading-goal-request";

it("연간 목표는 month를 빼고 보낸다", () => {
  const request = toCreateReadingGoalRequest({
    year: 2026,
    period: YEARLY_PERIOD,
    metric: "BOOK_COUNT",
    targetValue: 20,
  });

  expect(request).toEqual({
    year: 2026,
    metric: "BOOK_COUNT",
    targetValue: 20,
  });
  expect(request).not.toHaveProperty("month");
});

it("월간 독서 시간은 month를 싣고 분으로 바꾼다", () => {
  expect(
    toCreateReadingGoalRequest({
      year: 2026,
      period: 3,
      metric: "MINUTES",
      targetValue: 10,
    }),
  ).toEqual({ year: 2026, month: 3, metric: "MINUTES", targetValue: 600 });
});
