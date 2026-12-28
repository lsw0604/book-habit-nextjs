"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

import { cn, groupItemsByDate } from "@/shared/lib";
import {
  ActivityCalendar,
  ActivityDayNumber,
  ActivityDotDay,
  ActivityHeatmapDay,
  Label,
  Separator,
  Switch,
  type ActivityDayProps,
} from "@/shared/ui";
import { useSession } from "@/entities/user";

/**
 * `ActivityCalendar`를 눈으로 확인하는 쇼케이스 화면.
 *
 * 샘플 데이터는 2026년 8월에 **고정**되어 있다. 현재 달을 기준으로 만들면
 * 서버·클라이언트 타임존 차이로 하이드레이션이 어긋날 수 있어서, 데모에서는
 * 달을 못 박아 결과를 결정적으로 만들었다. 다른 달을 보려면 캘린더의
 * 이전/다음 버튼으로 이동하면 된다(데이터는 8월에만 있다).
 */

interface SampleLog {
  readonly id: number;
  readonly title: string;
  readonly coverUrl: string;
  readonly date: Date;
}

const ANCHOR_YEAR = 2026;
const ANCHOR_MONTH_INDEX = 7; // 8월

/** 일자 → 그날의 기록 개수. 잔디 0~4단계가 모두 보이도록 골랐다. */
const RECORD_COUNTS: Record<number, number> = {
  3: 1,
  4: 2,
  5: 3,
  6: 4,
  7: 5,
  12: 1,
  13: 2,
  18: 3,
  20: 1,
  25: 4,
  31: 2,
};

const BOOK_TITLES = [
  "데미안",
  "총, 균, 쇠",
  "코스모스",
  "사피엔스",
  "미움받을 용기",
];

/**
 * 알라딘 표지 썸네일. `next.config.ts`의 `remotePatterns`에 이미 등록돼 있다.
 * 원본은 200×293px(비율 0.683)이고 표지마다 세로가 달라 고정 비율은 아니다.
 */
const COVER_URL =
  "https://image.aladin.co.kr/product/30782/55/cover200/k442831368_1.jpg";

const SAMPLE_LOGS: SampleLog[] = Object.entries(RECORD_COUNTS).flatMap(
  ([day, count]) =>
    Array.from({ length: count }, (_, index) => {
      const seed = Number(day) + index;
      return {
        id: seed * 100 + index,
        title: BOOK_TITLES[seed % BOOK_TITLES.length],
        coverUrl: COVER_URL,
        date: new Date(ANCHOR_YEAR, ANCHOR_MONTH_INDEX, Number(day)),
      };
    }),
);

const SAMPLE_DATA = groupItemsByDate(SAMPLE_LOGS);
const INITIAL_DATE = `${ANCHOR_YEAR}-08-01`;

/**
 * 커스텀 `DayComponent` 예시 — 셀을 표지로 가득 채운다.
 *
 * 셀의 배경·비율·날짜 숫자 배치를 이 컴포넌트가 전부 소유한다는 것을 보여주는
 * 것이 목적이다. `aspect-[2/3]`으로 정사각형이 아닌 비율도 가능하다.
 */
function BookCoverDay({
  data,
  dayNumber,
  isToday,
  isSelected,
}: ActivityDayProps<SampleLog>) {
  const book = data?.[0];
  const extra = (data?.length ?? 0) - 1;

  return (
    <div
      className={cn(
        "relative aspect-[200/293] overflow-hidden rounded-[4px]",
        !book && "bg-muted",
        isToday && !isSelected && "ring-2 ring-primary",
        isSelected && "ring-2 ring-ring",
      )}
    >
      {book && (
        <Image
          src={book.coverUrl}
          alt={book.title}
          fill
          /* 셀이 40~60px이라 200px 원본이면 충분하다. */
          sizes="(max-width: 768px) 15vw, 60px"
          className="object-cover"
        />
      )}

      {/*
       * 표지 위 글자는 이미지가 무엇이든 읽혀야 하므로 스크림을 깐다.
       * DESIGN.md에 스크림 토큰이 없어 배경색의 불투명도를 쓴다.
       */}
      <ActivityDayNumber
        dayNumber={dayNumber}
        className={cn(
          "rounded-[4px] px-1",
          book ? "bg-background/85 text-foreground" : "text-muted-foreground",
        )}
      />

      {extra > 0 && (
        <span className="absolute right-1 bottom-1 rounded-[4px] bg-background/85 px-1 text-[10px] leading-[1.4] font-medium text-foreground">
          +{extra}
        </span>
      )}
    </div>
  );
}

function HeatmapLegend() {
  const steps = [
    { label: "0개", className: "bg-muted" },
    { label: "1개", className: "bg-primary/25" },
    { label: "2개", className: "bg-primary/50" },
    { label: "3개", className: "bg-primary/75" },
    { label: "4개+", className: "bg-primary" },
  ];

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs leading-[1.4] font-medium text-muted-foreground">
        적음
      </span>
      {steps.map((step) => (
        <div key={step.label} className="flex items-center gap-1">
          <span
            className={cn(
              "size-4 rounded-[4px] border border-border",
              step.className,
            )}
          />
          <span className="text-xs leading-[1.4] font-medium text-muted-foreground">
            {step.label}
          </span>
        </div>
      ))}
      <span className="text-xs leading-[1.4] font-medium text-muted-foreground">
        많음
      </span>
    </div>
  );
}

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-xl leading-[1.3] font-bold tracking-[-0.01em] text-title md:text-2xl">
          {title}
        </h2>
        <p className="text-sm leading-normal text-muted-foreground">
          {description}
        </p>
      </div>
      {children}
    </section>
  );
}

/**
 * 다크 테마 토글.
 *
 * 앱에는 아직 테마 토글이 없어 다크 대비를 확인할 방법이 없다. DESIGN.md ④의
 * 파생 규칙은 두 테마를 모두 확인한 뒤 커밋하라고 요구하므로, 이 화면에서만
 * `documentElement`에 `.dark`를 직접 붙였다 뗀다.
 */
function useDarkThemePreview(enabled: boolean) {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", enabled);

    return () => root.classList.remove("dark");
  }, [enabled]);
}

export function ActivityCalendarDemoView() {
  const [dark, setDark] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  useDarkThemePreview(dark);
  const { data: sessionData } = useSession(); // 서버에서 미리 받아온 세션을 읽어 로그인 여부를 확인한다. 로그인하지 않아도 화면은 보인다.

  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-10 px-4 py-10 md:px-6">
      <header className="flex flex-col gap-4">
        <h1 className="text-[1.75rem] leading-tight font-bold tracking-[-0.01em] text-title md:text-[2rem]">
          ActivityCalendar
        </h1>
        <p className="text-base leading-[1.6] text-foreground">
          날짜 셀 안쪽을 <code className="font-mono text-sm">DayComponent</code>
          로 통째로 갈아끼우는 월 단위 캘린더입니다. 아래 세 가지는 모두 같은
          컴포넌트이고, 넘긴{" "}
          <code className="font-mono text-sm">DayComponent</code>만 다릅니다.
        </p>
        <div className="flex items-center gap-2">
          <Switch id="dark-toggle" checked={dark} onCheckedChange={setDark} />
          <Label htmlFor="dark-toggle">다크 테마로 보기</Label>
        </div>
        <p className="text-sm leading-normal text-muted-foreground">
          샘플 데이터는 2026년 8월에 고정되어 있습니다. 다른 달로 이동하면
          기록이 없는 상태를 볼 수 있습니다.
        </p>
        {sessionData && (
          <p className="text-sm leading-normal text-muted-foreground">
            로그인된 사용자: {sessionData.email}
          </p>
        )}
      </header>

      <Separator />

      <Section
        title="기본"
        description="DayComponent를 넘기지 않으면 날짜 숫자만 표시합니다. 날짜를 누르면 선택됩니다."
      >
        <div className="flex flex-col gap-4 md:max-w-md">
          <ActivityCalendar<SampleLog>
            data={SAMPLE_DATA}
            initialDate={INITIAL_DATE}
            selectedDate={selectedDate}
            onDateClick={setSelectedDate}
          />
          <p className="text-sm leading-normal text-muted-foreground">
            선택한 날:{" "}
            <span className="font-mono text-foreground">
              {selectedDate
                ? `${selectedDate.getFullYear()}년 ${selectedDate.getMonth() + 1}월 ${selectedDate.getDate()}일`
                : "없음"}
            </span>
          </p>
        </div>
      </Section>

      <Section
        title="잔디 (ActivityHeatmapDay)"
        description="하루의 기록 개수를 5단계 음영으로 보여줍니다. onDateClick을 넘기지 않아 읽기 전용이고, 셀이 버튼이 아닌 role=img로 렌더링됩니다."
      >
        <div className="flex flex-col gap-4 md:max-w-md">
          <ActivityCalendar<SampleLog>
            data={SAMPLE_DATA}
            initialDate={INITIAL_DATE}
            DayComponent={ActivityHeatmapDay}
            selectedDate={selectedDate}
            onDateClick={setSelectedDate}
          />
          <HeatmapLegend />
        </div>
      </Section>

      <Section
        title="점 (ActivityDotDay)"
        description="같은 데이터를 점 개수로 표현합니다. 셀을 칠하지 않아 지면이 흰색 그대로 남고 날짜 숫자도 반전이 필요 없습니다. 4건 이상은 점 3개에서 자릅니다."
      >
        <div className="md:max-w-md">
          <ActivityCalendar<SampleLog>
            data={SAMPLE_DATA}
            initialDate={INITIAL_DATE}
            DayComponent={ActivityDotDay}
            selectedDate={selectedDate}
            onDateClick={setSelectedDate}
          />
        </div>
      </Section>

      <Section
        title="책 표지 (커스텀 DayComponent)"
        description="실제 알라딘 표지 썸네일(200×293)을 next/image로 채웁니다. 셀 비율·스크림·추가 개수 배지까지 DayComponent가 전부 소유합니다."
      >
        <div className="md:max-w-md">
          <ActivityCalendar<SampleLog>
            data={SAMPLE_DATA}
            initialDate={INITIAL_DATE}
            DayComponent={BookCoverDay}
            onDateClick={setSelectedDate}
            selectedDate={selectedDate}
          />
        </div>
      </Section>
    </div>
  );
}
