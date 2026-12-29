import { isSameYear } from "date-fns";

import type { ReadingLogSummary } from "@/entities/reading-log";
import { formatDate } from "@/shared/lib";

/**
 * 두 번 읽은 책은 1회독과 2회독이 섞여 날짜로만 구분된다. 그래서 올해가 아니면 연도를
 * 붙인다. 오늘을 아직 모르면(하이드레이션 전) 올해로 본다.
 */
const isThisYear = (date: Date, today: Date | null): boolean =>
  today === null || isSameYear(date, today);

/** 기록 한 줄. `12월 24일 목요일, 42쪽까지 1시간 10분` */
export const describeReadingLog = (
  { date, endPage, durationLabel }: ReadingLogSummary,
  today: Date | null,
): string => {
  const day = formatDate(
    date,
    isThisYear(date, today) ? "monthDayWeekday" : "long",
  );

  return `${day}, ${endPage}쪽까지 ${durationLabel}`;
};

/** 버튼이 가리키는 기록의 이름. `12월 25일 42~96쪽 기록` */
export const nameReadingLog = (
  { date, startPage, endPage }: ReadingLogSummary,
  today: Date | null,
): string => {
  const day = formatDate(date, isThisYear(date, today) ? "monthDay" : "medium");

  return `${day} ${startPage}~${endPage}쪽 기록`;
};
