"use client";

import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  getDay,
  getMonth,
  getYear,
  isValid,
  parseISO,
  startOfMonth,
  subMonths,
} from "date-fns";
import { useCallback, useMemo, useState } from "react";

import { useToday } from "@/shared/hooks";

interface UseActivityCalendarOptions {
  initialDate?: string | Date;
  onMonthChange?: (monthStart: Date) => void;
}

/**
 * 문자열/Date를 Date로 정규화한다. 파싱에 실패하면 null.
 *
 * 'yyyy-MM-dd'와 ISO 8601을 따로 다루지 않는다. `parseISO('2026-08-30')`은
 * 로컬 자정을 돌려주므로 `parse(s, 'yyyy-MM-dd', ...)`와 결과가 같다.
 */
function toDate(value: string | Date): Date | null {
  const parsed =
    typeof value === "string" ? parseISO(value) : new Date(value.getTime());
  return isValid(parsed) ? parsed : null;
}

export function useActivityCalendar({
  initialDate,
  onMonthChange,
}: UseActivityCalendarOptions = {}) {
  const today = useToday();

  /**
   * 표시 중인 달.
   *
   * ⚠️ `initialDate`를 주지 않으면 이 값이 서버 타임존 기준으로 정해진다.
   * 월 경계에서 서버와 클라이언트의 달이 갈릴 수 있다(UTC 서버 + KST 기준
   * 매월 말 9시간). React가 하이드레이션 후 클라이언트 값으로 교정하므로
   * 최종 화면은 옳지만 경고가 남는다. 서버 렌더되는 화면에 쓸 때는
   * `initialDate`를 넘겨 달을 고정하는 편이 안전하다.
   */
  const [currentDate, setCurrentDate] = useState<Date>(() => {
    const parsed = initialDate ? toDate(initialDate) : null;
    return parsed ?? new Date();
  });

  const calendarState = useMemo(() => {
    const monthStart = startOfMonth(currentDate);

    return {
      year: getYear(currentDate),
      /** 1~12. date-fns의 getMonth는 0부터 시작한다. */
      month: getMonth(currentDate) + 1,
      /** 1일의 요일(0=일). 그리드 앞쪽 빈 칸 수와 같다. */
      firstDayOffset: getDay(monthStart),
      daysInMonth: eachDayOfInterval({
        start: monthStart,
        end: endOfMonth(currentDate),
      }),
    };
  }, [currentDate]);

  const goTo = useCallback(
    (date: Date) => {
      setCurrentDate(date);
      onMonthChange?.(startOfMonth(date));
    },
    [onMonthChange],
  );

  const navigateMonth = useCallback(
    (direction: "prev" | "next") =>
      goTo(
        direction === "prev"
          ? subMonths(currentDate, 1)
          : addMonths(currentDate, 1),
      ),
    [currentDate, goTo],
  );

  const navigateToToday = useCallback(() => goTo(new Date()), [goTo]);

  return useMemo(
    () => ({ calendarState, today, navigateMonth, navigateToToday }),
    [calendarState, today, navigateMonth, navigateToToday],
  );
}
