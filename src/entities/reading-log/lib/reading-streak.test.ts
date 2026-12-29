import { describe, expect, it } from "vitest";

import { countReadingStreak, hasStreakBreak } from "./reading-streak";

const TODAY = new Date(2026, 2, 2, 9);

describe("countReadingStreak", () => {
  it.each([
    ["기록이 없으면", [], 0],
    ["오늘만 읽었으면", ["2026-03-02"], 1],
    [
      "달을 넘겨 이어 읽었으면",
      ["2026-03-02", "2026-03-01", "2026-02-28", "2026-02-26"],
      3,
    ],
    ["하루에 여러 번 읽어도", ["2026-03-02", "2026-03-02", "2026-03-01"], 2],
    ["오늘은 아직이고 어제까지 읽었으면", ["2026-03-01", "2026-02-28"], 2],
    ["그저께가 마지막이면", ["2026-02-28", "2026-02-27"], 0],
  ])("%s %j → %i일", (_case, dateKeys, expected) => {
    expect(countReadingStreak(dateKeys, TODAY)).toBe(expected);
  });
});

describe("hasStreakBreak", () => {
  it("하루라도 빈 날이 있으면 끊긴 것이다", () => {
    expect(hasStreakBreak(["2026-03-02", "2026-02-28"])).toBe(true);
  });

  it("같은 날이 반복되거나 달을 넘겨도 이어지면 끊기지 않았다", () => {
    expect(
      hasStreakBreak(["2026-03-02", "2026-03-02", "2026-03-01", "2026-02-28"]),
    ).toBe(false);
  });
});
