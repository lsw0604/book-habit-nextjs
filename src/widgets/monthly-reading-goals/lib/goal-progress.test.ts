import { expect, it } from "vitest";

import type { ReadingLogSummary } from "@/entities/reading-log";

import { getGoalProgress } from "./goal-progress";

const LOGS = [
  { pagesRead: 30, readingMinutes: 90 },
  { pagesRead: 69, readingMinutes: 45 },
] as ReadingLogSummary[];

it.each([
  ["PAGE_COUNT", 200, { current: 99, percent: 49 }],
  ["PAGE_COUNT", 50, { current: 99, percent: 100 }],
  // 반올림하면 다 채우기 전에 100%가 된다.
  ["MINUTES", 135.5, { current: 135, percent: 99 }],
  ["BOOK_COUNT", 3, null],
] as const)("%s 목표 %d의 달성량은 %j다", (metric, targetValue, expected) => {
  expect(getGoalProgress({ metric, targetValue }, LOGS)).toEqual(expected);
});

it("기록이 없으면 0%다", () => {
  expect(getGoalProgress({ metric: "MINUTES", targetValue: 60 }, [])).toEqual({
    current: 0,
    percent: 0,
  });
});
