"use client";

import { PencilIcon, PlusIcon, TargetIcon, Trash2Icon } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import {
  CreateReadingGoalForm,
  type RequestCreateReadingGoalDTO,
} from "@/features/create-reading-goal";
import {
  ReadingGoalList,
  selectReadingGoalList,
  toReadingGoalViewModel,
  type ReadingGoal,
  type ReadingGoalDTO,
} from "@/entities/reading-goal";
import { APIError } from "@/shared/api";
import { Button, EmptyState, Label, Separator, Switch } from "@/shared/ui";

/**
 * `entities/reading-goal`의 UI를 눈으로 확인하는 쇼케이스 화면.
 *
 * 더미 데이터는 BE가 실제로 내려주는 DTO 모양으로 만들고, 화면에는 실제
 * 매퍼(`selectReadingGoalList`/`toReadingGoalViewModel`)를 거쳐 넘긴다 —
 * 매퍼가 바뀌면 이 화면도 같이 깨져야 회귀를 놓치지 않는다.
 */

const TIMESTAMP = "2026-01-02T09:00:00";

function goalDTO(
  id: number,
  year: number,
  month: number | null,
  metric: ReadingGoalDTO["metric"],
  targetValue: number,
): ReadingGoalDTO {
  return {
    id,
    year,
    month,
    metric,
    targetValue,
    createdAt: TIMESTAMP,
    updatedAt: TIMESTAMP,
  };
}

/**
 * `GET /api/reading-goal`(필터 없음). 순서를 **일부러 섞었다** — BE가 정렬을
 * 보장하지 않으므로 `selectReadingGoalList`가 고정하는 순서를 확인하려는 것이다.
 */
const DUMMY_DATA: ReadingGoalDTO[] = [
  goalDTO(7, 2026, 9, "MINUTES", 600),
  goalDTO(2, 2025, null, "BOOK_COUNT", 12),
  goalDTO(5, 2026, 8, "PAGE_COUNT", 1200),
  goalDTO(3, 2026, null, "PAGE_COUNT", 12000),
  goalDTO(8, 2026, 9, "BOOK_COUNT", 3),
  goalDTO(1, 2026, null, "BOOK_COUNT", 30),
  goalDTO(6, 2026, 9, "PAGE_COUNT", 1500),
  goalDTO(4, 2026, null, "MINUTES", 6000),
  goalDTO(9, 2026, 8, "MINUTES", 90),
];

/**
 * `?year=2026&month=9`를 흉내 낸다. 월을 지정하면 그 달의 월간 목표만 온다고
 * 가정했다(명세에는 "미지정 시 연간+월간 목표 전체"라고만 적혀 있다).
 */
const MONTHLY_DUMMY_DATA = DUMMY_DATA.filter(
  (goal) => goal.year === 2026 && goal.month === 9,
);

/** `GET /api/reading-goal/{id}` — 목록과 같은 모양이다. */
const DETAIL_DUMMY_DATA: ReadingGoalDTO = goalDTO(4, 2026, null, "MINUTES", 6000);

const MONTHLY_GOALS = selectReadingGoalList(MONTHLY_DUMMY_DATA);
const DETAIL_GOAL = toReadingGoalViewModel(DETAIL_DUMMY_DATA);

/** 네트워크 왕복을 흉내 내 `isSubmitting`("저장 중…")이 보이게 한다. */
const FAKE_LATENCY_MS = 600;

/**
 * `POST /api/reading-goal`을 흉내 낸다. 같은 연도·기간·지표 목표가 이미 있으면
 * 409로 거절한다고 **가정했다** — 명세에 중복 규칙이 적혀 있지 않아 BE 확인이 필요하다.
 */
function fakeCreateReadingGoal(
  goals: readonly ReadingGoalDTO[],
  payload: RequestCreateReadingGoalDTO,
): Promise<ReadingGoalDTO> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const month = payload.month ?? null;
      const duplicated = goals.some(
        (goal) =>
          goal.year === payload.year &&
          goal.month === month &&
          goal.metric === payload.metric,
      );

      if (duplicated) {
        reject(
          new APIError(
            "이미 같은 기간·지표의 목표가 있어요.",
            "server",
            409,
          ),
        );
        return;
      }

      const nextId = Math.max(0, ...goals.map((goal) => goal.id)) + 1;
      resolve(
        goalDTO(nextId, payload.year, month, payload.metric, payload.targetValue),
      );
    }, FAKE_LATENCY_MS);
  });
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

/** `activity-calendar-demo-view`와 같은 이유(앱에 아직 테마 토글이 없다)로 로컬로 둔다. */
function useDarkThemePreview(enabled: boolean) {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", enabled);

    return () => root.classList.remove("dark");
  }, [enabled]);
}

/**
 * 수정·삭제 버튼 자리만 보여주는 더미 슬롯. `features/update-reading-goal`·
 * `features/delete-reading-goal`가 생기면 그 버튼이 이 자리를 대신 채운다.
 */
function renderDummyActions(
  goal: ReadingGoal,
  onAction: (message: string) => void,
) {
  return (
    <>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="목표 수정"
        onClick={() => onAction(`목표 수정 — id=${goal.id}`)}
      >
        <PencilIcon />
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="목표 삭제"
        className="text-destructive hover:text-destructive"
        onClick={() => onAction(`목표 삭제 — id=${goal.id}`)}
      >
        <Trash2Icon />
      </Button>
    </>
  );
}

export function ReadingGoalDemoView() {
  const [dark, setDark] = useState(false);
  const [actionLog, setActionLog] = useState<string | null>(null);
  const [goalDTOs, setGoalDTOs] = useState<ReadingGoalDTO[]>(DUMMY_DATA);
  const [lastRequest, setLastRequest] =
    useState<RequestCreateReadingGoalDTO | null>(null);
  useDarkThemePreview(dark);

  const allGoals = selectReadingGoalList(goalDTOs);

  const handleCreate = async (payload: RequestCreateReadingGoalDTO) => {
    setLastRequest(payload);
    const created = await fakeCreateReadingGoal(goalDTOs, payload);
    setGoalDTOs((previous) => [...previous, created]);
  };

  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-10 px-4 py-10 md:px-6">
      <header className="flex flex-col gap-4">
        <h1 className="text-[1.75rem] leading-tight font-bold tracking-[-0.01em] text-title md:text-[2rem]">
          ReadingGoal UI
        </h1>
        <p className="text-base leading-[1.6] text-foreground">
          <code className="font-mono text-sm">ReadingGoalList</code>를 더미
          데이터로 확인합니다. BE가 달성량을 내려주지 않아 목표치만 보이고 진행
          바는 없습니다.
        </p>
        <div className="flex items-center gap-2">
          <Switch id="dark-toggle" checked={dark} onCheckedChange={setDark} />
          <Label htmlFor="dark-toggle">다크 테마로 보기</Label>
        </div>
      </header>

      <Separator />

      <Section
        title="1. 전체 목표 (필터 없음)"
        description="더미 DTO는 순서를 섞어 두었습니다. 최근 연도 → 연간 목표 → 1월부터 월간 목표 → 지표(책·쪽수·시간) 순으로 정렬돼야 합니다. 아래 입력 폼으로 만든 목표도 여기에 정렬돼 들어갑니다. 수정·삭제 슬롯은 아직 dummy입니다."
      >
        <div className="max-w-xl">
          <ReadingGoalList
            goals={allGoals}
            renderActions={(goal) => renderDummyActions(goal, setActionLog)}
          />
        </div>
        <p className="font-mono text-sm text-muted-foreground">
          {actionLog ?? "버튼을 눌러보세요."}
        </p>
      </Section>

      <Section
        title="2. 입력 폼 (features/create-reading-goal)"
        description="API 대신 로컬 더미 상태에 추가합니다(600ms 지연). 목표를 비우거나 숫자가 아니면 검증 오류, 이미 있는 연도·기간·지표 조합(예: 2026년 · 연간 · 읽은 책)이면 409 오류를 흉내 냅니다. 독서 시간은 시간 단위로 입력하고 분으로 바꿔 보냅니다."
      >
        <div className="grid max-w-3xl gap-6 md:grid-cols-2">
          <CreateReadingGoalForm onSubmit={handleCreate} />
          <div className="flex flex-col gap-2">
            <p className="text-sm leading-normal font-medium text-foreground">
              마지막 요청 바디
            </p>
            <pre className="rounded-lg bg-muted p-4 font-mono text-xs leading-[1.4] whitespace-pre-wrap text-muted-foreground">
              {lastRequest
                ? JSON.stringify(lastRequest, null, 2)
                : "아직 제출하지 않았어요."}
            </pre>
          </div>
        </div>
      </Section>

      <Section
        title="3. 월 필터 (?year=2026&month=9)"
        description="이번 달 월간 목표만 보이는 화면을 가정했습니다. 독서 시간 600분은 10시간으로 풀어 씁니다."
      >
        <div className="max-w-xl">
          <ReadingGoalList goals={MONTHLY_GOALS} />
        </div>
      </Section>

      <Section
        title="4. 단건 조회 (GET /api/reading-goal/{id})"
        description="응답이 목록 항목과 같은 모양이라 전용 상세 UI를 따로 두지 않고, 같은 행 하나로 그립니다."
      >
        <div className="max-w-xl">
          <ReadingGoalList goals={[DETAIL_GOAL]} />
        </div>
      </Section>

      <Section
        title="빈 상태"
        description="목표가 없을 때는 ReadingGoalList가 아니라 호출부(view)가 EmptyState를 그립니다 — 다른 entity 목록과 같은 자리 분담입니다."
      >
        <div className="max-w-xl min-h-64">
          <EmptyState
            icon={TargetIcon}
            title="아직 독서 목표가 없어요"
            description="올해 몇 권을 읽고 싶은지 정해보세요."
          >
            <Button variant="ghost" size="sm">
              <PlusIcon />
              목표 만들기
            </Button>
          </EmptyState>
        </div>
      </Section>
    </div>
  );
}
