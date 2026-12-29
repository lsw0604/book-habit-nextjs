import { describe, expect, it } from "vitest";

import type { ReadingLogSummary } from "@/entities/reading-log";

import {
  describeStartPage,
  getEditReadingLogInput,
  getNewReadingLogInput,
} from "./to-form-input";

const TODAY = new Date(2026, 0, 10);

describe("새 기록의 초기값", () => {
  it("읽던 쪽에서 이어지고 시각은 비어 있다", () => {
    expect(
      getNewReadingLogInput({ currentPage: 120, totalPage: 300 }, TODAY),
    ).toEqual({
      date: TODAY,
      startTime: undefined,
      endTime: undefined,
      startPage: "120",
      endPage: "",
      memo: "",
    });
  });

  it("끝까지 읽은 책은 처음부터 시작한다", () => {
    expect(
      getNewReadingLogInput({ currentPage: 300, totalPage: 300 }, TODAY)
        .startPage,
    ).toBe("0");
  });

  it("총 쪽수를 모르면 읽던 쪽을 그대로 쓴다", () => {
    expect(
      getNewReadingLogInput({ currentPage: 300, totalPage: null }, TODAY)
        .startPage,
    ).toBe("300");
  });
});

it("수정할 때는 기존 기록으로 채운다", () => {
  const log = {
    startPage: 10,
    endPage: 30,
    date: new Date(2026, 0, 3),
    startTime: new Date(2026, 0, 3, 14, 0),
    endTime: new Date(2026, 0, 3, 14, 35),
    memo: null,
  } as ReadingLogSummary;

  expect(getEditReadingLogInput(log)).toEqual({
    date: log.date,
    startTime: log.startTime,
    endTime: log.endTime,
    startPage: "10",
    endPage: "30",
    memo: "",
  });
});

describe("새 기록의 시작 쪽 설명", () => {
  it.each([
    {
      currentPage: 120,
      totalPage: 300,
      expected: "읽던 쪽에서 이어서 시작해요",
    },
    {
      currentPage: 120,
      totalPage: null,
      expected: "읽던 쪽에서 이어서 시작해요",
    },
    {
      currentPage: 300,
      totalPage: 300,
      expected: "다 읽은 책이라 처음부터 시작해요",
    },
    { currentPage: 0, totalPage: 300, expected: null },
    { currentPage: 0, totalPage: null, expected: null },
  ])(
    "현재 $currentPage, 전체 $totalPage → $expected",
    ({ currentPage, totalPage, expected }) => {
      expect(describeStartPage({ currentPage, totalPage })).toBe(expected);
    },
  );
});
