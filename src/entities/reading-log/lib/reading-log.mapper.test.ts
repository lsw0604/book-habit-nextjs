import { expect, it } from "vitest";

import type { ReadingLogDetailDTO } from "../api";
import {
  toReadingLogDetailViewModel,
  toReadingLogSummaryViewModel,
} from "./reading-log.mapper";

const dto: ReadingLogDetailDTO = {
  id: 3,
  myBookId: 7,
  startPage: 10,
  endPage: 30,
  startTime: "2026-01-03T14:30:00.000Z",
  endTime: "2026-01-03T15:20:00.000Z",
  readingMinutes: 50,
  date: "2026-01-03T00:00:00.000Z",
  memo: null,
  createdAt: "2026-01-03T15:20:00.000Z",
  updatedAt: "2026-01-03T15:20:00.000Z",
};

const expected = {
  startTime: new Date("2026-01-03T14:30:00.000Z"),
  endTime: new Date("2026-01-03T15:20:00.000Z"),
  timeRangeLabel: "23:30 - 00:20",
};

it("목록 항목이 시각 원본과 표시 문구를 함께 갖는다", () => {
  const book = { title: "미움받을 용기", thumbnail: null };

  expect(toReadingLogSummaryViewModel({ ...dto, book })).toMatchObject(
    expected,
  );
});

it("상세도 시각 원본과 표시 문구를 함께 갖는다", () => {
  expect(toReadingLogDetailViewModel(dto)).toMatchObject(expected);
});
