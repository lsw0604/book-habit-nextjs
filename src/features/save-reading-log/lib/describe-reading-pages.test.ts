import { describe, expect, it } from "vitest";

import { describeReadingPages } from "./describe-reading-pages";

describe("describeReadingPages", () => {
  it("읽은 쪽수와 이 기록이 끝난 지점을 알려준다", () => {
    expect(
      describeReadingPages({
        startPage: "120",
        endPage: "144",
        totalPage: 300,
      }),
    ).toBe("24쪽 읽음 · 300쪽 중 48%까지");
  });

  it("다 읽기 전에는 100%로 올려 보이지 않는다", () => {
    expect(
      describeReadingPages({
        startPage: "120",
        endPage: "299",
        totalPage: 300,
      }),
    ).toBe("179쪽 읽음 · 300쪽 중 99%까지");
  });

  it("마지막 쪽이면 끝까지 읽었다고 알려준다", () => {
    expect(
      describeReadingPages({
        startPage: "120",
        endPage: "300",
        totalPage: 300,
      }),
    ).toBe("180쪽 읽음 · 마지막 쪽까지 읽었어요");
  });

  it("전체 쪽수를 모르면 읽은 쪽수만 알려준다", () => {
    expect(
      describeReadingPages({
        startPage: "120",
        endPage: "144",
        totalPage: null,
      }),
    ).toBe("24쪽 읽음");
  });

  it("앞뒤 공백은 무시한다", () => {
    expect(
      describeReadingPages({
        startPage: " 120",
        endPage: "144 ",
        totalPage: null,
      }),
    ).toBe("24쪽 읽음");
  });

  it.each([
    { startPage: "120", endPage: "" },
    { startPage: "", endPage: "144" },
    { startPage: "120", endPage: "14a" },
    { startPage: "120", endPage: "100" },
    { startPage: "120", endPage: "301" },
  ])(
    "$startPage → $endPage처럼 저장할 수 없는 값이면 보이지 않는다",
    (pages) => {
      expect(describeReadingPages({ ...pages, totalPage: 300 })).toBeNull();
    },
  );
});
