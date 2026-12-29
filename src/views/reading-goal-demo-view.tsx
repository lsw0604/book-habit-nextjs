"use client";

import {
  LogInIcon,
  PencilIcon,
  PlusIcon,
  TargetIcon,
  Trash2Icon,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";

import {
  formatReadingGoalName,
  ReadingGoalList,
  selectReadingGoalList,
  toReadingGoalViewModel,
  useFetchReadingGoals,
  type ReadingGoal,
  type ReadingGoalDTO,
} from "@/entities/reading-goal";
import { useCachedSession } from "@/entities/user";
import { CreateReadingGoalForm } from "@/features/create-reading-goal";
import { DeleteReadingGoalDialog } from "@/features/delete-reading-goal";
import { UpdateReadingGoalForm } from "@/features/update-reading-goal";
import { cn } from "@/shared/lib";
import {
  Button,
  buttonVariants,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  EmptyState,
  Label,
  QueryState,
  Separator,
  Skeleton,
  Switch,
} from "@/shared/ui";

/**
 * 독서 목표를 눈으로 확인하는 쇼케이스 화면. 1번과 2번 구역은 실제 API를 쓰고 나머지는
 * 더미 데이터를 쓴다.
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

/** `GET /api/reading-goal`(필터 없음)을 흉내 낸 더미. 3번 구역이 여기서 한 달을 골라 쓴다. */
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

/** 세션이 없는데 조회하면 401을 거쳐 로그인 화면으로 튕기므로, 요청하지 않고 안내만 한다. */
function SignedOutNotice({ title }: { title: string }) {
  return (
    <EmptyState icon={LogInIcon} title={title}>
      <Link
        href={`/login?redirectTo=${encodeURIComponent("/demo/reading-goal")}`}
        className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
      >
        로그인
      </Link>
    </EmptyState>
  );
}

interface EditorState {
  isOpen: boolean;
  goal?: ReadingGoal;
}

/** 실제 목표 목록에 수정 창과 삭제 확인 창을 조합한다. */
function MyReadingGoals() {
  const { data, error, isPending, refetch } = useFetchReadingGoals();
  const [editor, setEditor] = useState<EditorState>({ isOpen: false });
  const [deletingGoal, setDeletingGoal] = useState<ReadingGoal | null>(null);

  // `goal`은 남겨 둔다. 함께 비우면 창이 사라지는 동안 폼이 먼저 없어진다.
  const closeEditor = () => setEditor((prev) => ({ ...prev, isOpen: false }));

  return (
    <>
      <QueryState
        isPending={isPending}
        // 다시 불러오기만 실패했으면 이미 받은 목표를 계속 보여준다.
        isError={!data}
        error={error}
        onRetry={refetch}
        errorTitle="독서 목표를 불러오지 못했어요"
        skeleton={<MyReadingGoalsSkeleton />}
      >
        {data && data.length > 0 ? (
          <ReadingGoalList
            goals={data}
            renderActions={(goal) => (
              <ReadingGoalActions
                goal={goal}
                onEdit={() => setEditor({ isOpen: true, goal })}
                onDelete={() => setDeletingGoal(goal)}
              />
            )}
          />
        ) : (
          <EmptyState
            icon={TargetIcon}
            title="아직 독서 목표가 없어요"
            description="아래 입력 폼에서 첫 목표를 만들어 보세요."
          />
        )}
      </QueryState>

      <Dialog
        open={editor.isOpen}
        onOpenChange={(open) => {
          if (!open) closeEditor();
        }}
        disablePointerDismissal
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>목표 수정</DialogTitle>
            {editor.goal ? (
              <DialogDescription>
                {formatReadingGoalName(editor.goal)}
              </DialogDescription>
            ) : null}
          </DialogHeader>
          {editor.goal ? (
            <UpdateReadingGoalForm
              key={editor.goal.id}
              goal={editor.goal}
              onSaved={closeEditor}
              onCancel={closeEditor}
            />
          ) : null}
        </DialogContent>
      </Dialog>

      <DeleteReadingGoalDialog
        goal={deletingGoal}
        onCancel={() => setDeletingGoal(null)}
        onDeleted={() => setDeletingGoal(null)}
      />
    </>
  );
}

/** 누르는 영역은 44px로 두고, 위아래를 당겨 행 높이를 유지한다. */
const actionClassName = "-my-3 text-muted-foreground";

function ReadingGoalActions({
  goal,
  onEdit,
  onDelete,
}: {
  goal: ReadingGoal;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const name = formatReadingGoalName(goal);

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        className={actionClassName}
        aria-label={`${name} 수정`}
        onClick={onEdit}
      >
        <PencilIcon />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className={actionClassName}
        aria-label={`${name} 삭제`}
        onClick={onDelete}
      >
        <Trash2Icon />
      </Button>
    </>
  );
}

function MyReadingGoalsSkeleton() {
  return (
    <ul
      aria-busy
      aria-label="독서 목표를 불러오는 중"
      className="divide-y divide-border"
    >
      {[0, 1, 2].map((key) => (
        <li key={key} className="flex items-center gap-4 py-3">
          <Skeleton className="size-5 shrink-0" />
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <Skeleton className="h-5 w-20" />
            <Skeleton className="h-4 w-32" />
          </div>
          <Skeleton className="h-5 w-16" />
        </li>
      ))}
    </ul>
  );
}

export function ReadingGoalDemoView() {
  const [dark, setDark] = useState(false);
  const [createdCount, setCreatedCount] = useState(0);
  const { isAuthenticated } = useCachedSession();
  useDarkThemePreview(dark);

  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-10 px-4 py-10 md:px-6">
      <header className="flex flex-col gap-4">
        <h1 className="text-[1.75rem] leading-tight font-bold tracking-[-0.02em] text-title md:text-[2rem]">
          ReadingGoal UI
        </h1>
        <p className="text-base leading-[1.6] text-foreground">
          독서 목표의 목록과 만들기·수정·삭제를 확인합니다. 1번과 2번은 실제
          API를 쓰고 나머지는 더미 데이터입니다. BE가 달성량을 내려주지 않아
          목표치만 보이고 진행 바는 없습니다.
        </p>
        <div className="flex items-center gap-2">
          <Switch id="dark-toggle" checked={dark} onCheckedChange={setDark} />
          <Label htmlFor="dark-toggle">다크 테마로 보기</Label>
        </div>
      </header>

      <Separator />

      <Section
        title="1. 전체 목표 (필터 없음)"
        description="로그인한 계정의 실제 목표입니다. 여기서 수정하거나 삭제하면 실제 데이터가 바뀝니다. 최근 연도 → 연간 목표 → 1월부터 월간 목표 → 지표(책·쪽수·시간) 순으로 정렬돼야 합니다."
      >
        <div className="max-w-xl">
          {isAuthenticated ? (
            <MyReadingGoals />
          ) : (
            <SignedOutNotice title="로그인하면 내 독서 목표를 볼 수 있어요" />
          )}
        </div>
      </Section>

      <Section
        title="2. 입력 폼 (features/create-reading-goal)"
        description="저장하면 로그인한 계정에 실제 목표가 만들어지고 1번 목록에 나타납니다. 목표를 비우거나 숫자가 아니면 검증 오류, 이미 있는 연도·기간·지표 조합이면 409 안내가 보여야 합니다. 독서 시간은 시간 단위로 입력하고 분으로 바꿔 보냅니다."
      >
        <div className="max-w-xl">
          {isAuthenticated ? (
            <div className="flex flex-col gap-4">
              <CreateReadingGoalForm
                onSaved={() => setCreatedCount((count) => count + 1)}
              />
              <p
                aria-live="polite"
                className="text-sm leading-normal text-muted-foreground"
              >
                이 화면에서 만든 목표 {createdCount}개
              </p>
            </div>
          ) : (
            <SignedOutNotice title="로그인하면 독서 목표를 만들 수 있어요" />
          )}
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
