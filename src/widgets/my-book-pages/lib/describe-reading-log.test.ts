import { expect, it } from "vitest";

import type { ReadingLogSummary } from "@/entities/reading-log";

import { describeReadingLog, nameReadingLog } from "./describe-reading-log";

const LOG = {
  date: new Date(2026, 0, 3),
  startPage: 10,
  endPage: 30,
  durationLabel: "35분",
} as ReadingLogSummary;

it("올해 기록은 연도 없이 쓴다", () => {
  const today = new Date(2026, 11, 29);

  expect(describeReadingLog(LOG, today)).toBe(
    "01월 03일 토요일, 30쪽까지 35분",
  );
  expect(nameReadingLog(LOG, today)).toBe("01월 03일 10~30쪽 기록");
});

it("올해가 아닌 기록에는 연도를 붙인다", () => {
  const today = new Date(2027, 0, 1);

  expect(describeReadingLog(LOG, today)).toBe(
    "2026년 01월 03일 토요일, 30쪽까지 35분",
  );
  expect(nameReadingLog(LOG, today)).toBe("2026년 01월 03일 10~30쪽 기록");
});

it("오늘을 아직 모르면 연도를 붙이지 않는다", () => {
  expect(nameReadingLog(LOG, null)).toBe("01월 03일 10~30쪽 기록");
});
