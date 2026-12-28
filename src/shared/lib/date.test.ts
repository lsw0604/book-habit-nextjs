import { describe, expect, it } from "vitest";

import { toDateKey } from "./date";

describe("toDateKey", () => {
  it("날짜 키는 한국 시간 기준이다", () => {
    expect(toDateKey(new Date("2026-01-02T15:30:00Z"))).toBe("2026-01-03");
  });
});
