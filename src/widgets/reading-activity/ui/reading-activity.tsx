"use client";

import { endOfMonth, isSameDay, startOfMonth } from "date-fns";
import { RotateCcwIcon } from "lucide-react";
import { useMemo, useState } from "react";

import {
  ReadingLogTimeline,
  useFetchReadingLogsInRange,
  useFetchReadingStreak,
  type ReadingLogSummary,
} from "@/entities/reading-log";
import {
  cn,
  formatDate,
  formatMinutes,
  groupItemsByDate,
  toDateKey,
} from "@/shared/lib";
import {
  ActivityCalendar,
  ActivityDotDay,
  Button,
  FieldError,
  Section,
} from "@/shared/ui";

interface ReadingActivityProps {
  today: Date;
}

const toMonthRange = (date: Date) => ({
  from: toDateKey(startOfMonth(date)),
  to: toDateKey(endOfMonth(date)),
});

/** 연속 기록과 이번 달 요약, 읽은 날 캘린더. 날짜를 누르면 그날의 기록을 아래에 보인다. */
export function ReadingActivity({ today }: ReadingActivityProps) {
  const [month, setMonth] = useState(() => startOfMonth(today));
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const {
    data: logs,
    error,
    refetch,
  } = useFetchReadingLogsInRange(toMonthRange(month));

  const logsByDate = useMemo(() => groupItemsByDate(logs), [logs]);

  return (
    <Section title="독서 활동" className="gap-4">
      <ReadingSummary today={today} />

      {/* 달을 옮긴 직후에는 기록이 아직 없다. 빈 달로 읽히지 않게 흐리게 둔다. */}
      <div
        aria-busy={!logs && !error}
        className={cn(
          "transition-opacity duration-150",
          !logs && !error && "opacity-60",
        )}
      >
        <ActivityCalendar<ReadingLogSummary>
          data={logsByDate}
          initialDate={today}
          DayComponent={ActivityDotDay}
          selectedDate={selectedDate}
          onDateClick={(date) =>
            setSelectedDate((prev) =>
              prev && isSameDay(prev, date) ? null : date,
            )
          }
          onMonthChange={(monthStart) => {
            setMonth(monthStart);
            setSelectedDate(null);
          }}
        />
      </div>

      {!logs && error ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <FieldError className="whitespace-pre-line">
            {error.userMessage}
          </FieldError>
          <Button variant="ghost" size="sm" onClick={() => refetch()}>
            <RotateCcwIcon />
            다시 시도
          </Button>
        </div>
      ) : null}

      {logs && selectedDate ? (
        <SelectedDayLogs
          date={selectedDate}
          logs={logsByDate[toDateKey(selectedDate)] ?? []}
        />
      ) : null}
    </Section>
  );
}

function SelectedDayLogs({
  date,
  logs,
}: {
  date: Date;
  logs: readonly ReadingLogSummary[];
}) {
  if (logs.length === 0) {
    return (
      <p className="text-sm leading-normal text-muted-foreground">
        {formatDate(date, "monthDay")}에는 기록이 없어요.
      </p>
    );
  }

  return <ReadingLogTimeline logs={logs} />;
}

/**
 * 캘린더에서 다른 달을 봐도 여기는 이번 달 그대로다. 보여 줄 값이 없으면 0을 늘어놓지
 * 않고 줄을 통째로 뺀다. 조회에 실패했을 때도 같다. 안내는 캘린더 쪽에서 한다.
 */
function ReadingSummary({ today }: ReadingActivityProps) {
  const { data: streak = 0 } = useFetchReadingStreak(today);
  const { data: logs = [] } = useFetchReadingLogsInRange(toMonthRange(today));

  const readDays = new Set(logs.map(({ date }) => toDateKey(date))).size;
  const minutes = logs.reduce((sum, log) => sum + log.readingMinutes, 0);

  const stats = [
    streak > 0 ? { label: "연속 기록", value: `${streak}일` } : null,
    readDays > 0 ? { label: "이번 달 읽은 날", value: `${readDays}일` } : null,
    minutes > 0
      ? { label: "이번 달 읽은 시간", value: formatMinutes(minutes) }
      : null,
  ].filter((stat) => stat !== null);

  if (stats.length === 0) return null;

  return (
    <dl className="flex divide-x divide-border">
      {stats.map(({ label, value }) => (
        <div
          key={label}
          className="flex flex-col gap-1 px-4 first:pl-0 last:pr-0 md:px-6"
        >
          <dt className="text-[0.8125rem] leading-normal text-muted-foreground">
            {label}
          </dt>
          <dd className="text-xl leading-[1.2] font-bold text-title tabular-nums md:text-[1.75rem]">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
