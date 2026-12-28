import type { DefaultValues } from "react-hook-form";

import type { ReadingLogSummary } from "@/entities/reading-log";

import type { SaveReadingLogFormInput } from "../model";

/** 이어 읽는 경우가 많아 읽던 쪽에서 시작한다. 끝까지 읽은 책은 다시 읽는 것으로 본다. */
const toStartPage = (currentPage: number, totalPage: number | null): number =>
  totalPage !== null && currentPage >= totalPage ? 0 : currentPage;

export const getNewReadingLogInput = (
  {
    currentPage,
    totalPage,
  }: { currentPage: number; totalPage: number | null },
  today = new Date(),
): DefaultValues<SaveReadingLogFormInput> => ({
  date: today,
  startTime: undefined,
  endTime: undefined,
  startPage: String(toStartPage(currentPage, totalPage)),
  endPage: "",
  memo: "",
});

export const getEditReadingLogInput = (
  log: ReadingLogSummary,
): SaveReadingLogFormInput => ({
  date: log.date,
  startTime: log.startTime,
  endTime: log.endTime,
  startPage: String(log.startPage),
  endPage: String(log.endPage),
  memo: log.memo ?? "",
});
