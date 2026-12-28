import { addDays, differenceInMinutes, set } from "date-fns";

import type { SaveReadingLogFormValues } from "../model";

export interface ReadingPeriod {
  startTime: Date;
  endTime: Date;
  minutes: number;
  /** 자정을 넘겨 읽었는지. */
  endsNextDay: boolean;
}

/**
 * 시간 입력칸은 고른 날짜와 상관없이 **오늘 날짜**로 시각을 만든다. 그대로 보내면 어제
 * 기록의 시각이 오늘로 저장되므로 시·분만 가져와 기록 날짜에 붙인다.
 */
const placeOn = (date: Date, time: Date): Date =>
  set(date, {
    hours: time.getHours(),
    minutes: time.getMinutes(),
    seconds: 0,
    milliseconds: 0,
  });

/** 종료가 시작보다 이르면 자정을 넘긴 것으로 본다(23:30~00:20). */
export const resolveReadingPeriod = ({
  date,
  startTime,
  endTime,
}: Pick<
  SaveReadingLogFormValues,
  "date" | "startTime" | "endTime"
>): ReadingPeriod => {
  const start = placeOn(date, startTime);
  const sameDayEnd = placeOn(date, endTime);
  const endsNextDay = sameDayEnd < start;
  const end = endsNextDay ? addDays(sameDayEnd, 1) : sameDayEnd;

  return {
    startTime: start,
    endTime: end,
    minutes: differenceInMinutes(end, start),
    endsNextDay,
  };
};
