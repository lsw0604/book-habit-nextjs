import { getDay } from "date-fns";

import { cn } from "@/shared/lib";

import type { ActivityDayProps } from "../types";

/**
 * 셀 왼쪽 위의 날짜 숫자. 셀마다 내용이 달라도 날짜는 같은 자리에 있어야 한 달을 훑을
 * 수 있다. 커스텀 `DayComponent`에서도 이걸 쓴다.
 *
 * 오늘은 숫자 뒤의 로즈 원으로만 나타낸다. 그 밖의 색은 부모에게서 물려받는다.
 */
export function ActivityDayNumber({
  dayNumber,
  isToday = false,
  className,
}: {
  readonly dayNumber: number;
  readonly isToday?: boolean;
  readonly className?: string;
}) {
  return (
    <span
      className={cn(
        "absolute top-0.5 left-0.5 grid size-5.5 place-content-center rounded-full text-xs leading-none tabular-nums",
        isToday && "bg-primary font-semibold text-primary-foreground",
        className,
      )}
    >
      {dayNumber}
    </span>
  );
}

const isWeekend = (date: Date) => {
  const day = getDay(date);
  return day === 0 || day === 6;
};

/** `DayComponent`를 넘기지 않았을 때 쓰는 기본 셀. 날짜 숫자만 보인다. */
export function ActivityDay<T>({
  date,
  dayNumber,
  isToday,
  isSelected,
}: ActivityDayProps<T>) {
  return (
    <div
      className={cn(
        "relative aspect-square rounded-sm transition-colors",
        isSelected && "bg-muted",
        isWeekend(date) ? "text-muted-foreground" : "text-foreground",
      )}
    >
      <ActivityDayNumber dayNumber={dayNumber} isToday={isToday} />
    </div>
  );
}

/**
 * 잔디. 하루의 기록 개수(`data.length`)를 다섯 단계로 칠한다. 색만으로 알리지 않도록
 * 개수는 셀의 `aria-label`에도 싣는다(`ActivityCalendarDay`).
 */
const HEATMAP_LEVELS = [
  "bg-muted text-foreground",
  "bg-heat-1 text-foreground",
  "bg-heat-2 text-foreground",
  "bg-heat-3 text-heat-3-foreground",
  "bg-heat-4 text-primary-foreground",
] as const;

export function ActivityHeatmapDay<T>({
  data,
  dayNumber,
  isToday,
  isSelected,
}: ActivityDayProps<T>) {
  const level = Math.min(data?.length ?? 0, HEATMAP_LEVELS.length - 1);

  return (
    <div
      className={cn(
        "relative aspect-square rounded-sm transition-colors",
        HEATMAP_LEVELS[level],
        // 칠한 칸 위에서는 로즈 원이 묻힌다. 오늘은 잉크색 링으로 나타낸다.
        isToday && "ring-[1.5px] ring-foreground",
        isSelected && "ring-2 ring-ring",
      )}
    >
      <ActivityDayNumber dayNumber={dayNumber} />
    </div>
  );
}

/**
 * 점. 하루의 기록 개수를 점 개수로 보인다. 한눈에 셀 수 있게 세 개까지만 그리고,
 * 정확한 개수는 셀의 `aria-label`에 싣는다.
 */
const MAX_DOTS = 3;

export function ActivityDotDay<T>({
  date,
  data,
  dayNumber,
  isToday,
  isSelected,
}: ActivityDayProps<T>) {
  const dotCount = Math.min(data?.length ?? 0, MAX_DOTS);

  return (
    <div
      className={cn(
        "relative aspect-square rounded-sm transition-colors",
        isSelected && "bg-muted",
        isWeekend(date) ? "text-muted-foreground" : "text-foreground",
      )}
    >
      <ActivityDayNumber dayNumber={dayNumber} isToday={isToday} />
      <div className="absolute inset-x-0 bottom-2 flex items-center justify-center gap-1">
        {Array.from({ length: dotCount }, (_, index) => (
          <span
            key={index}
            className="size-1.5 shrink-0 rounded-full bg-primary"
          />
        ))}
      </div>
    </div>
  );
}
