import { describe, expect, it } from "vitest";

import { resolveReadingPeriod } from "./resolve-reading-period";
import {
  toCreateReadingLogRequest,
  toUpdateReadingLogRequest,
} from "./to-reading-log-request";

const DATE = new Date(2026, 0, 3);

/** 시간 입력칸은 고른 날짜와 상관없이 오늘 날짜로 시각을 만든다. */
const at = (hours: number, minutes: number, seconds = 0) =>
  new Date(2026, 0, 10, hours, minutes, seconds);

const VALUES = {
  date: DATE,
  startTime: at(14, 0),
  endTime: at(14, 35),
  startPage: 10,
  endPage: 30,
  memo: "",
};

describe("resolveReadingPeriod", () => {
  it("자정을 넘기면 종료만 다음 날이다", () => {
    const period = resolveReadingPeriod({
      date: DATE,
      startTime: at(23, 30),
      endTime: at(0, 20),
    });

    expect(period.startTime.toISOString()).toBe("2026-01-03T14:30:00.000Z");
    expect(period.endTime.toISOString()).toBe("2026-01-03T15:20:00.000Z");
    expect(period).toMatchObject({ minutes: 50, endsNextDay: true });
  });

  it.each([
    ["같은 시각", at(14, 0), at(14, 0)],
    ["초만 거꾸로인 같은 분", at(14, 0, 40), at(14, 0, 10)],
  ])("%s이면 다음 날이 아니라 0분이다", (_name, startTime, endTime) => {
    expect(
      resolveReadingPeriod({ date: DATE, startTime, endTime }),
    ).toMatchObject({ minutes: 0, endsNextDay: false });
  });
});

describe("toCreateReadingLogRequest", () => {
  it("선택한 날짜와 시각을 합치고 빈 메모는 뺀다", () => {
    expect(toCreateReadingLogRequest(7, VALUES)).toEqual({
      myBookId: 7,
      startPage: 10,
      endPage: 30,
      date: "2026-01-03",
      startTime: "2026-01-03T05:00:00.000Z",
      endTime: "2026-01-03T05:35:00.000Z",
    });
    expect(toCreateReadingLogRequest(7, VALUES)).not.toHaveProperty("memo");
  });

  it("메모가 있으면 보낸다", () => {
    expect(
      toCreateReadingLogRequest(7, { ...VALUES, memo: "좋았다" }).memo,
    ).toBe("좋았다");
  });
});

describe("toUpdateReadingLogRequest", () => {
  it("비운 메모를 빈 문자열로 보내고 myBookId는 보내지 않는다", () => {
    const request = toUpdateReadingLogRequest(VALUES);

    expect(request.memo).toBe("");
    expect(request).not.toHaveProperty("myBookId");
    expect(request.date).toBe("2026-01-03");
  });
});
