"use client";

import { BookOpenIcon, PencilIcon, Trash2Icon } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import {
  ReadingLogTimeline,
  toReadingLogSummaryViewModel,
  type ReadingLogListItemDTO,
  type ReadingLogSummary,
} from "@/entities/reading-log";
import { Button, EmptyState, Label, Separator, Switch } from "@/shared/ui";

/**
 * `ReadingLogTimeline`을 눈으로 확인하는 쇼케이스 화면.
 *
 * 더미 데이터는 `ReadingLogListItemDTO`(BE가 실제로 내려주는 모양)로 만들고,
 * 화면에는 `toReadingLogSummaryViewModel`(실제 매퍼)을 거쳐 넘긴다 — 데모가
 * 매퍼를 우회한 별도 경로를 타면 매퍼가 바뀌어도 이 화면은 안 깨져서
 * 회귀를 놓친다.
 *
 * 날짜는 `activity-calendar-demo-view`와 같은 이유로 2026년 8월에 고정했다
 * (서버·클라이언트 타임존 차이로 인한 하이드레이션 불일치 방지).
 */

const COVER_URL =
  "https://image.aladin.co.kr/product/30782/55/cover200/k442831368_1.jpg";

/** `2026-08-07T14:00` 형태의 로컬 ISO 문자열을 만든다. */
function isoAt(day: number, hour: number, minute: number): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `2026-08-${pad(day)}T${pad(hour)}:${pad(minute)}:00`;
}

const DUMMY_READING_LOG_DTOS: ReadingLogListItemDTO[] = [
  {
    id: 1,
    myBookId: 1,
    startPage: 100,
    endPage: 132,
    startTime: isoAt(7, 14, 0),
    endTime: isoAt(7, 14, 35),
    readingMinutes: 35,
    date: "2026-08-07",
    memo: "책임 회피가 아니라 과제의 분리라는 개념이 흥미로웠다. 인간관계의 고민을 아들러식으로 다시 보게 됐다.",
    createdAt: isoAt(7, 14, 35),
    updatedAt: isoAt(7, 14, 35),
    book: { title: "미움받을 용기", thumbnail: COVER_URL },
  },
  {
    id: 2,
    myBookId: 1,
    startPage: 80,
    endPage: 100,
    startTime: isoAt(7, 9, 10),
    endTime: isoAt(7, 9, 40),
    readingMinutes: 30,
    date: "2026-08-07",
    memo: null,
    createdAt: isoAt(7, 9, 40),
    updatedAt: isoAt(7, 9, 40),
    book: { title: "미움받을 용기", thumbnail: COVER_URL },
  },
  {
    id: 3,
    myBookId: 2,
    startPage: 210,
    endPage: 260,
    startTime: isoAt(6, 21, 0),
    endTime: isoAt(6, 22, 10),
    readingMinutes: 70,
    date: "2026-08-06",
    memo: "칼 세이건의 문장이 시적이라 한 챕터를 두 번 읽었다.",
    createdAt: isoAt(6, 22, 10),
    updatedAt: isoAt(6, 22, 10),
    book: { title: "코스모스", thumbnail: COVER_URL },
  },
  {
    id: 4,
    myBookId: 3,
    startPage: 40,
    endPage: 55,
    startTime: isoAt(6, 13, 0),
    endTime: isoAt(6, 13, 20),
    readingMinutes: 20,
    date: "2026-08-06",
    memo: null,
    createdAt: isoAt(6, 13, 20),
    updatedAt: isoAt(6, 13, 20),
    book: { title: "사피엔스", thumbnail: null },
  },
  {
    id: 5,
    myBookId: 4,
    startPage: 1,
    endPage: 45,
    startTime: isoAt(3, 20, 0),
    endTime: isoAt(3, 21, 5),
    readingMinutes: 65,
    date: "2026-08-03",
    memo: "싱클레어의 이야기가 시작된다. 알을 깨고 나온다는 상징이 첫 장부터 나온다.",
    createdAt: isoAt(3, 21, 5),
    updatedAt: isoAt(3, 21, 5),
    book: { title: "데미안", thumbnail: COVER_URL },
  },
  {
    id: 6,
    myBookId: 4,
    startPage: 1,
    endPage: 45,
    startTime: isoAt(3, 20, 0),
    endTime: isoAt(3, 21, 5),
    readingMinutes: 65,
    date: "2026-08-03",
    memo: "싱클레어의 이야기가 시작된다. 알을 깨고 나온다는 상징이 첫 장부터 나온다.",
    createdAt: isoAt(3, 21, 5),
    updatedAt: isoAt(3, 21, 5),
    book: { title: "데미안", thumbnail: COVER_URL },
  },
  {
    id: 7,
    myBookId: 4,
    startPage: 1,
    endPage: 45,
    startTime: isoAt(3, 20, 0),
    endTime: isoAt(3, 21, 5),
    readingMinutes: 65,
    date: "2026-08-03",
    memo: "싱클레어의 이야기가 시작된다. 알을 깨고 나온다는 상징이 첫 장부터 나온다.",
    createdAt: isoAt(3, 21, 5),
    updatedAt: isoAt(3, 21, 5),
    book: { title: "데미안", thumbnail: COVER_URL },
  },
];

const DUMMY_READING_LOGS = DUMMY_READING_LOG_DTOS.map(
  toReadingLogSummaryViewModel,
);

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-xl leading-[1.3] font-bold tracking-[-0.02em] text-title md:text-2xl">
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

/** `activity-calendar-demo-view`와 같은 이유(앱에 아직 테마 토글이 없다)로 로컬로 둔다. */
function useDarkThemePreview(enabled: boolean) {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", enabled);

    return () => root.classList.remove("dark");
  }, [enabled]);
}

/**
 * 수정·삭제 버튼 자리만 보여주는 더미 슬롯. 데모는 더미 데이터라 서버에 요청하지 않고
 * 아래에 로그만 남긴다. 실제 버튼은 `widgets/my-book-reading-logs`가 채운다.
 */
function renderDummyActions(
  log: ReadingLogSummary,
  onAction: (message: string) => void,
) {
  return (
    <>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="독서 기록 수정"
        onClick={() => onAction(`"${log.title}" 기록 수정 — id=${log.id}`)}
      >
        <PencilIcon />
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="독서 기록 삭제"
        className="text-destructive-text hover:text-destructive-text"
        onClick={() => onAction(`"${log.title}" 기록 삭제 — id=${log.id}`)}
      >
        <Trash2Icon />
      </Button>
    </>
  );
}

export function ReadingLogDemoView() {
  const [dark, setDark] = useState(false);
  const [actionLog, setActionLog] = useState<string | null>(null);
  const [focusDate, setFocusDate] = useState<Date | undefined>(undefined);
  useDarkThemePreview(dark);

  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-10 px-4 py-10 md:px-6">
      <header className="flex flex-col gap-4">
        <h1 className="text-[1.75rem] leading-tight font-bold tracking-[-0.02em] text-title md:text-[2rem]">
          ReadingLog Timeline
        </h1>
        <p className="text-base leading-[1.6] text-foreground">
          독서 기록을 날짜별로 묶어 세로 타임라인으로 보여주는{" "}
          <code className="tabular-nums text-sm">ReadingLogTimeline</code>을
          확인합니다. 점·선은 그 날 안에서만 이어지고, 기록이 없는 날은 아예
          나타나지 않습니다.
        </p>
        <div className="flex items-center gap-2">
          <Switch id="dark-toggle" checked={dark} onCheckedChange={setDark} />
          <Label htmlFor="dark-toggle">다크 테마로 보기</Label>
        </div>
      </header>

      <Separator />

      <Section
        title="기본"
        description="같은 날 여러 번 읽으면(8월 7일) 점 두 개가 한 선으로 이어지고, 하루 총 독서 시간이 날짜 옆에 뜹니다. 표지가 없는 기록(사피엔스)은 자리표시 아이콘으로 대체됩니다."
      >
        <div className="max-w-xl">
          <ReadingLogTimeline logs={DUMMY_READING_LOGS} />
        </div>
      </Section>

      <Section
        title="날짜 포커스 (focusDate)"
        description="/reading-log?date=... 같은 링크로 들어왔을 때를 흉내냅니다. 기록이 있는 날(8/7, 8/6)은 그 그룹으로 스크롤되고 테두리로 표시됩니다. 기록이 없는 날(8/1)을 고르면 가장 가까운 날짜(8/3)로 대신 이동합니다."
      >
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" onClick={() => setFocusDate(new Date(2026, 7, 7))}>
              8월 7일로 이동
            </Button>
            <Button variant="secondary" size="sm" onClick={() => setFocusDate(new Date(2026, 7, 6))}>
              8월 6일로 이동
            </Button>
            <Button variant="secondary" size="sm" onClick={() => setFocusDate(new Date(2026, 7, 1))}>
              8월 1일로 이동 (기록 없음)
            </Button>
          </div>
          <div className="max-h-72 max-w-xl overflow-y-auto">
            <ReadingLogTimeline logs={DUMMY_READING_LOGS} focusDate={focusDate} />
          </div>
        </div>
      </Section>

      <Section
        title="특정 도서 (showBook=false)"
        description="도서 상세처럼 이미 책 하나로 맥락이 좁혀진 화면에서 쓰는 형태입니다. myBookId로 필터링한 기록만 넘기고 showBook을 꺼서, 항목마다 같은 표지·제목이 반복되지 않습니다."
      >
        <div className="max-w-xl">
          <ReadingLogTimeline
            logs={DUMMY_READING_LOGS.filter((log) => log.myBookId === 1)}
            showBook={false}
          />
        </div>
      </Section>

      <Section
        title="액션 슬롯 (renderActions, dummy)"
        description="수정·삭제 버튼이 들어갈 자리(renderActions)만 미리 보는 목업입니다. 실제로 지워지거나 수정되지 않고, 눌렀다는 로그만 아래에 남습니다. 동작하는 화면은 서재 상세(widgets/my-book-reading-logs)에 있습니다."
      >
        <div className="flex max-w-xl flex-col gap-3">
          <ReadingLogTimeline
            logs={DUMMY_READING_LOGS.slice(0, 2)}
            renderActions={(log) => renderDummyActions(log, setActionLog)}
          />
          <p className="tabular-nums text-sm text-muted-foreground">
            {actionLog ?? "버튼을 눌러보세요."}
          </p>
        </div>
      </Section>

      <Section
        title="빈 상태"
        description="기록이 하나도 없을 때는 ReadingLogTimeline이 아니라 호출부(view)가 EmptyState를 그립니다 — LibraryView가 서재 목록에서 하는 것과 같은 자리 분담입니다."
      >
        <div className="max-w-xl min-h-64">
          <EmptyState
            icon={BookOpenIcon}
            title="아직 기록이 없어요"
            description="책을 읽고 독서 기록을 남기면 여기에 타임라인으로 보여요."
          />
        </div>
      </Section>
    </div>
  );
}
