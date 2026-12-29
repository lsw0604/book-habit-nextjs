import type { DefaultValues } from "react-hook-form";

import type { ReadingLogSummary } from "@/entities/reading-log";

import type { SaveReadingLogFormInput } from "../model";

interface MyBookPages {
  currentPage: number;
  totalPage: number | null;
}

/** 끝까지 읽은 책에 새 기록을 남기면 다시 읽는 것으로 본다. */
const isRereading = ({ currentPage, totalPage }: MyBookPages): boolean =>
  totalPage !== null && currentPage >= totalPage;

/** 이어 읽는 경우가 많아 읽던 쪽에서 시작한다. */
const toStartPage = (myBook: MyBookPages): number =>
  isRereading(myBook) ? 0 : myBook.currentPage;

/**
 * 새 기록의 시작 쪽에 왜 그 값이 들어 있는지. 읽던 쪽이 0이면 설명할 것이 없어 `null`이다.
 * 수정할 때는 쓰지 않는다. 그때 시작 쪽은 그 기록에 적었던 값이다.
 */
export const describeStartPage = (myBook: MyBookPages): string | null => {
  if (isRereading(myBook)) return "다 읽은 책이라 처음부터 시작해요";
  return myBook.currentPage > 0 ? "읽던 쪽에서 이어서 시작해요" : null;
};

export const getNewReadingLogInput = (
  myBook: MyBookPages,
  today = new Date(),
): DefaultValues<SaveReadingLogFormInput> => ({
  date: today,
  startTime: undefined,
  endTime: undefined,
  startPage: String(toStartPage(myBook)),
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
