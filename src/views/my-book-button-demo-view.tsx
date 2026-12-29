"use client";

import {
  BookCheck,
  BookmarkPlus,
  BookOpen,
  Trash2Icon,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import {
  MY_BOOK_STATUS,
  MyBookButton,
  MyBookCard,
  type MyBookStatus,
  type MyBookSummary,
} from "@/entities/my-book";
import { AddMyBookActions } from "@/features/add-my-book";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Button,
  Input,
  Label,
  Separator,
  Switch,
} from "@/shared/ui";

/**
 * `entities/my-book`의 UI를 눈으로 확인하는 쇼케이스 화면. `docs/architecture.md`
 * 2장의 "views = 완성형 페이지" 규칙대로, entities(`MyBookButton`,
 * `MyBookCard`)와 features(`AddMyBookActions`) 전부를 하향 참조한다.
 */

const STATUS_BUTTONS: {
  status: MyBookStatus;
  icon: LucideIcon;
  label: string;
}[] = [
  { status: MY_BOOK_STATUS.WANT_TO_READ, icon: BookmarkPlus, label: "읽고 싶어요" },
  { status: MY_BOOK_STATUS.CURRENTLY_READING, icon: BookOpen, label: "읽는 중" },
  { status: MY_BOOK_STATUS.READ, icon: BookCheck, label: "읽었어요" },
];

/** 실제 알라딘 ISBN-13. AddMyBookActions 데모가 그럴듯한 값을 갖도록 고정 데이터로 둔다. */
const SAMPLE_ISBN = "9788937460449";

/**
 * 알라딘 표지 썸네일. `next.config.ts`의 `remotePatterns`에 이미 등록돼 있다
 * (`activity-calendar-demo-view`와 같은 URL).
 */
const COVER_URL =
  "https://image.aladin.co.kr/product/30782/55/cover200/k442831368_1.jpg";

/**
 * `MyBookCard`가 실무에서 마주치는 조합을 고른 더미 데이터.
 *
 * - `progress: 0`과 `progress: null`을 둘 다 넣은 이유는 DESIGN.md Progress의
 *   "값이 없으면 0으로 그리지 말고 줄을 뺀다" 규정 — 총 페이지를 **아는데** 아직
 *   안 읽은 책(0%, 바가 뜸)과 총 페이지를 **모르는** 책(null, 바가 아예 없음)이
 *   화면에서 어떻게 갈리는지 나란히 보여준다.
 * - `rating: 0`도 하나 섞었다 — "미평가"라 별점 자체가 렌더링되지 않는다.
 */
const DUMMY_MY_BOOKS: MyBookSummary[] = [
  {
    id: 1,
    status: MY_BOOK_STATUS.WANT_TO_READ,
    rating: 0,
    currentPage: 0,
    readCount: 0,
    title: "코스모스",
    thumbnail: COVER_URL,
    totalPage: 352,
    progress: 0,
  },
  {
    id: 2,
    status: MY_BOOK_STATUS.CURRENTLY_READING,
    rating: 0,
    currentPage: 148,
    readCount: 1,
    title: "총, 균, 쇠: 무기·병균·금속은 인류의 운명을 어떻게 바꿨는가",
    thumbnail: COVER_URL,
    totalPage: 736,
    progress: 20,
  },
  {
    id: 3,
    status: MY_BOOK_STATUS.CURRENTLY_READING,
    rating: 3,
    currentPage: 210,
    readCount: 1,
    title: "사피엔스",
    thumbnail: null,
    totalPage: null,
    progress: null,
  },
  {
    id: 4,
    status: MY_BOOK_STATUS.READ,
    rating: 4.5,
    currentPage: 264,
    readCount: 1,
    title: "미움받을 용기",
    thumbnail: COVER_URL,
    totalPage: 264,
    progress: 100,
  },
  {
    id: 5,
    status: MY_BOOK_STATUS.READ,
    rating: 5,
    currentPage: 195,
    readCount: 2,
    title: "데미안",
    thumbnail: COVER_URL,
    totalPage: 195,
    progress: 100,
  },
  {
    id: 6,
    status: MY_BOOK_STATUS.CURRENTLY_READING,
    rating: 0,
    currentPage: 412,
    readCount: 1,
    title: "코스모스 완전판 (양장, 개정판, 전면 개정판, 리커버 에디션)",
    thumbnail: COVER_URL,
    totalPage: 560,
    progress: 74,
  },
];

/**
 * 삭제 확인 모달의 분기를 눈으로 확인하기 위한 프리셋.
 *
 * 실제 화면에서는 이 값들이 `useFetchMyBookByIsbn`이 내려주는 `MyBookDetail`에서
 * 온다(`counts.readingLog` / `rating` / `currentPage` /
 * `readCount`). 여기서는 뮤테이션을 부르지 않고 UI 분기만 보여준다.
 */
interface DeletePreset {
  id: string;
  title: string;
  hint: string;
  counts: { readingLog: number };
  rating: number;
  currentPage: number;
  readCount: number;
}

const DELETE_PRESETS: DeletePreset[] = [
  {
    id: "empty",
    title: "담기만 한 책",
    hint: "기록·별점·진행이 전부 0 — 잃을 게 없다",
    counts: { readingLog: 0 },
    rating: 0,
    currentPage: 0,
    readCount: 0,
  },
  {
    id: "progress-only",
    title: "읽는 중인 책",
    hint: "독서 기록은 없지만 진행과 별점이 남아 있다",
    counts: { readingLog: 0 },
    rating: 4,
    currentPage: 210,
    readCount: 0,
  },
  {
    id: "rich",
    title: "기록이 쌓인 책",
    hint: "독서 기록 12개 + 완독 2회",
    counts: { readingLog: 12 },
    rating: 5,
    currentPage: 195,
    readCount: 2,
  },
];

/**
 * 함께 사라지는 것들을 문장으로 만든다. `null`이면 잃을 게 없다는 뜻이라
 * 호출부가 확인 창을 띄우지 않고 바로 실행한다 — 매번 뜨는 확인 창은
 * 곧 읽지 않고 누르는 버튼이 되기 때문이다(DESIGN.md AlertDialog).
 *
 * `counts`만 보지 않는 이유는 별점·진행률도 되돌릴 수 없기 때문이다.
 * 400쪽까지 읽고 별 넷을 준 책이 독서 기록이 없다는 이유로 조용히 지워지면 안 된다.
 */
function buildLossSentence(preset: DeletePreset): string | null {
  const parts = [
    preset.counts.readingLog > 0 ? `독서 기록 ${preset.counts.readingLog}개` : null,
    preset.readCount > 0 ? `완독 ${preset.readCount}회` : null,
    preset.rating > 0 ? `내 별점 ${preset.rating}점` : null,
    preset.currentPage > 0 ? `${preset.currentPage}쪽까지의 진행` : null,
  ].filter((part) => part !== null);

  return parts.length > 0 ? parts.join(", ") : null;
}

/**
 * 다크 테마 토글. `activity-calendar-demo-view`와 같은 이유(앱에 아직 테마
 * 토글이 없어 다크 대비를 확인할 방법이 없다)로 이 화면에도 로컬로 둔다.
 */
function useDarkThemePreview(enabled: boolean) {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", enabled);

    return () => root.classList.remove("dark");
  }, [enabled]);
}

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

export function MyBookButtonDemoView() {
  const [dark, setDark] = useState(false);
  const [activeStatus, setActiveStatus] = useState<MyBookStatus | null>(
    MY_BOOK_STATUS.CURRENTLY_READING,
  );
  const [isbn, setIsbn] = useState(SAMPLE_ISBN);
  /** 확인 창에 올라간 대상. `null`이면 창이 닫힌 상태다. */
  const [deleteTarget, setDeleteTarget] = useState<DeletePreset | null>(null);
  const [deleteLog, setDeleteLog] = useState<string | null>(null);

  useDarkThemePreview(dark);

  const requestDelete = (preset: DeletePreset) => {
    const loss = buildLossSentence(preset);

    // 잃을 게 없으면 마찰을 주지 않는다.
    if (loss === null) {
      setDeleteLog(`"${preset.title}" — 확인 없이 바로 삭제했습니다.`);
      return;
    }

    setDeleteLog(null);
    setDeleteTarget(preset);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;

    setDeleteLog(`"${deleteTarget.title}" — 확인을 거쳐 삭제했습니다.`);
    // AlertDialogAction은 닫기를 겸하지 않는다. 닫는 시점은 호출부가 정한다.
    setDeleteTarget(null);
  };

  const lossSentence = deleteTarget ? buildLossSentence(deleteTarget) : null;

  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-10 px-4 py-10 md:px-6">
      <header className="flex flex-col gap-4">
        <h1 className="text-[1.75rem] leading-tight font-bold tracking-[-0.02em] text-title md:text-[2rem]">
          MyBook UI
        </h1>
        <p className="text-base leading-[1.6] text-foreground">
          서재 상태를 고르는 <code className="tabular-nums text-sm">MyBookButton</code>
          , 그 셋을 묶어 실제 뮤테이션까지 연결한{" "}
          <code className="tabular-nums text-sm">AddMyBookActions</code>, 서재
          그리드의 한 칸인 <code className="tabular-nums text-sm">MyBookCard</code>
          를 확인합니다.
        </p>
        <div className="flex items-center gap-2">
          <Switch id="dark-toggle" checked={dark} onCheckedChange={setDark} />
          <Label htmlFor="dark-toggle">다크 테마로 보기</Label>
        </div>
      </header>

      <Separator />

      <Section
        title="기본 상태"
        description="선택되지 않은 상태입니다. 셋 다 같은 컴포넌트이고 icon·label만 다릅니다."
      >
        <div className="grid max-w-md grid-cols-3 gap-2.5">
          {STATUS_BUTTONS.map(({ status, icon, label }) => (
            <MyBookButton
              key={status}
              icon={icon}
              label={label}
              onClick={() => {}}
            />
          ))}
        </div>
      </Section>

      <Section
        title="선택됨 (isActive)"
        description="눌러서 어떤 버튼이 isActive=true가 되는지 바꿔볼 수 있습니다."
      >
        <div className="grid max-w-md grid-cols-3 gap-2.5">
          {STATUS_BUTTONS.map(({ status, icon, label }) => (
            <MyBookButton
              key={status}
              icon={icon}
              label={label}
              isActive={activeStatus === status}
              onClick={() => setActiveStatus(status)}
            />
          ))}
        </div>
      </Section>

      <Section
        title="비활성 (disabled)"
        description="AddMyBookActions가 뮤테이션 진행 중일 때 세 버튼 모두에 주는 상태입니다."
      >
        <div className="grid max-w-md grid-cols-3 gap-2.5">
          {STATUS_BUTTONS.map(({ status, icon, label }) => (
            <MyBookButton
              key={status}
              icon={icon}
              label={label}
              disabled
              onClick={() => {}}
            />
          ))}
        </div>
      </Section>

      <Separator />

      <Section
        title="AddMyBookActions"
        description="features/add-my-book이 소유한 실제 컴포넌트입니다. 버튼을 누르면 useAddMyBook 뮤테이션이 이 ISBN으로 POST /api/my-book을 호출합니다 — 백엔드가 떠 있고 로그인돼 있어야 반영됩니다."
      >
        <div className="flex max-w-md flex-col gap-3">
          <div className="flex flex-col gap-2">
            <Label htmlFor="isbn-input">ISBN</Label>
            <Input
              id="isbn-input"
              value={isbn}
              onChange={(event) => setIsbn(event.target.value)}
            />
          </div>
          <AddMyBookActions isbn={isbn} />
        </div>
      </Section>

      <Separator />

      <Section
        title="AlertDialog — 삭제 확인"
        description="잃을 게 있을 때만 확인 창을 띄웁니다. 첫 번째는 창 없이 바로 삭제되고, 나머지 둘은 무엇이 함께 사라지는지 문장으로 보여줍니다. 창이 열린 상태에서 브라우저 폭을 640px 아래로 줄이면 중앙 다이얼로그가 하단 바텀 시트로 바뀝니다."
      >
        <div className="flex max-w-md flex-col gap-3">
          <ul className="flex flex-col divide-y divide-border">
            {DELETE_PRESETS.map((preset) => (
              <li
                key={preset.id}
                className="flex items-center justify-between gap-4 py-3"
              >
                <div className="flex min-w-0 flex-col gap-1">
                  <span className="text-base leading-[1.6] font-semibold text-foreground">
                    {preset.title}
                  </span>
                  <span className="text-sm leading-normal text-muted-foreground">
                    {preset.hint}
                  </span>
                </div>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => requestDelete(preset)}
                >
                  <Trash2Icon />
                  서재에서 빼기
                </Button>
              </li>
            ))}
          </ul>

          {/* 확인을 거쳤는지 아닌지가 분기의 전부라 결과를 글로 남긴다. */}
          <p
            aria-live="polite"
            className="min-h-5 text-sm leading-normal text-muted-foreground"
          >
            {deleteLog}
          </p>
        </div>

        <AlertDialog
          open={deleteTarget !== null}
          onOpenChange={(open) => {
            if (!open) setDeleteTarget(null);
          }}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>서재에서 뺄까요?</AlertDialogTitle>
              <AlertDialogDescription>
                {lossSentence}가 함께 삭제됩니다. 되돌릴 수 없어요.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>취소</AlertDialogCancel>
              <AlertDialogAction onClick={confirmDelete}>
                서재에서 빼기
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </Section>

      <Separator />

      <Section
        title="MyBookCard"
        description="entities/my-book이 소유한 서재 그리드 카드입니다. library-view와 같은 그리드(grid-cols-2 sm:3 lg:4)로 더미 데이터 6종을 늘어놓아, 별점·진행률·표지 유무 조합이 어떻게 보이는지 비교합니다."
      >
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {DUMMY_MY_BOOKS.map((myBook) => (
            <li key={myBook.id} className="min-w-0">
              <MyBookCard myBook={myBook} />
            </li>
          ))}
        </ul>
      </Section>
    </div>
  );
}
