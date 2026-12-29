import { differenceInCalendarDays, parseISO, subDays } from "date-fns";

import { toDateKey } from "@/shared/lib";

/**
 * 오늘까지 며칠 이어서 읽었는지 센다.
 *
 * 오늘 기록이 아직 없어도 어제까지 이어졌으면 끊긴 것으로 보지 않는다. 하루가 끝나기
 * 전에 0으로 보이면 매일 아침 기록이 사라진 것처럼 읽힌다.
 *
 * @param dateKeys `toDateKey`로 만든 읽은 날. 순서와 중복은 상관없다.
 */
export const countReadingStreak = (
  dateKeys: readonly string[],
  today: Date,
): number => {
  const readDates = new Set(dateKeys);
  let cursor = readDates.has(toDateKey(today)) ? today : subDays(today, 1);
  let streak = 0;

  while (readDates.has(toDateKey(cursor))) {
    streak += 1;
    cursor = subDays(cursor, 1);
  }

  return streak;
};

/** 최신순으로 늘어선 읽은 날 사이에 빈 날이 있는지. 있으면 더 옛날 기록은 볼 필요가 없다. */
export const hasStreakBreak = (dateKeys: readonly string[]): boolean =>
  dateKeys.some(
    (dateKey, index) =>
      index > 0 &&
      differenceInCalendarDays(
        parseISO(dateKeys[index - 1]),
        parseISO(dateKey),
      ) > 1,
  );
