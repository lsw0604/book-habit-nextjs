"use client";

import { endOfMonth, startOfMonth } from "date-fns";
import { PencilIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";

import {
  formatReadingGoalName,
  formatReadingGoalValue,
  READING_GOAL_METRIC_OPTIONS,
  useFetchReadingGoals,
  type ReadingGoal,
} from "@/entities/reading-goal";
import {
  useFetchReadingLogsInRange,
  type ReadingLogSummary,
} from "@/entities/reading-log";
import { CreateReadingGoalForm } from "@/features/create-reading-goal";
import { DeleteReadingGoalDialog } from "@/features/delete-reading-goal";
import { UpdateReadingGoalForm } from "@/features/update-reading-goal";
import { toDateKey } from "@/shared/lib";
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  Progress,
  QueryState,
  Section,
  Skeleton,
} from "@/shared/ui";

import { getGoalProgress } from "../lib";

interface MonthlyReadingGoalsProps {
  today: Date;
}

interface EditorState {
  isOpen: boolean;
  /** 있으면 수정, 없으면 추가. */
  goal?: ReadingGoal;
}

/** 이번 달 목표와 달성량. 연간 목표는 다루지 않는다. */
export function MonthlyReadingGoals({ today }: MonthlyReadingGoalsProps) {
  const year = today.getFullYear();
  const month = today.getMonth() + 1;

  const {
    data: goals,
    error,
    isPending,
    refetch,
  } = useFetchReadingGoals({ year, month });
  const { data: logs } = useFetchReadingLogsInRange({
    from: toDateKey(startOfMonth(today)),
    to: toDateKey(endOfMonth(today)),
  });

  const [editor, setEditor] = useState<EditorState>({ isOpen: false });
  const [deletingGoal, setDeletingGoal] = useState<ReadingGoal | null>(null);

  // `goal`은 남겨 둔다. 함께 비우면 창이 사라지는 동안 수정 폼이 추가 폼으로 바뀌어 보인다.
  const closeEditor = () => setEditor((prev) => ({ ...prev, isOpen: false }));

  // 같은 달에 지표마다 하나만 만들 수 있다.
  const availableMetrics = READING_GOAL_METRIC_OPTIONS.map(
    ({ metric }) => metric,
  ).filter((metric) => !goals?.some((goal) => goal.metric === metric));

  return (
    <Section title={`${month}월 목표`} className="gap-4">
      <QueryState
        isPending={isPending}
        // 다시 불러오기만 실패했으면 이미 받은 목표를 계속 보여준다.
        isError={!goals}
        error={error}
        onRetry={refetch}
        errorTitle="독서 목표를 불러오지 못했어요"
        skeleton={<MonthlyReadingGoalsSkeleton />}
      >
        <div className="flex flex-col gap-2">
          {goals && goals.length > 0 ? (
            <ul className="divide-y divide-border">
              {goals.map((goal) => (
                <GoalRow
                  key={goal.id}
                  goal={goal}
                  logs={logs}
                  onEdit={() => setEditor({ isOpen: true, goal })}
                  onDelete={() => setDeletingGoal(goal)}
                />
              ))}
            </ul>
          ) : null}

          {availableMetrics.length > 0 ? (
            <Button
              variant="ghost"
              size="sm"
              className="-ml-4 min-h-11 self-start"
              onClick={() => setEditor({ isOpen: true })}
            >
              <PlusIcon />
              {goals?.length ? "목표 추가" : "이번 달 목표 세우기"}
            </Button>
          ) : null}
        </div>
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
            <DialogTitle>
              {editor.goal ? "목표 수정" : `${month}월 목표 세우기`}
            </DialogTitle>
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
          ) : (
            <CreateReadingGoalForm
              month={{ year, month }}
              metrics={availableMetrics}
              onSaved={closeEditor}
              onCancel={closeEditor}
            />
          )}
        </DialogContent>
      </Dialog>

      <DeleteReadingGoalDialog
        goal={deletingGoal}
        onCancel={() => setDeletingGoal(null)}
        onDeleted={() => setDeletingGoal(null)}
      />
    </Section>
  );
}

function GoalRow({
  goal,
  logs,
  onEdit,
  onDelete,
}: {
  goal: ReadingGoal;
  /** 아직 못 받았거나 실패했으면 `undefined`. 0%로 그리면 거짓말이 되므로 목표치만 보인다. */
  logs: readonly ReadingLogSummary[] | undefined;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const label = READING_GOAL_METRIC_OPTIONS.find(
    ({ metric }) => metric === goal.metric,
  )?.label;
  const name = formatReadingGoalName(goal);
  const progress = logs ? getGoalProgress(goal, logs) : null;

  return (
    <li className="flex items-center gap-2 py-3">
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h3 className="text-sm leading-normal font-medium text-foreground">
            {label}
          </h3>
          <p className="font-mono text-sm leading-normal text-muted-foreground">
            {progress
              ? `${formatReadingGoalValue(goal.metric, progress.current)} / ${goal.targetLabel}`
              : `목표 ${goal.targetLabel}`}
          </p>
        </div>
        {progress ? (
          <Progress value={progress.percent} label={`${name} 달성률`} />
        ) : null}
      </div>

      <div className="flex shrink-0 items-center">
        <Button
          variant="ghost"
          size="icon"
          className="-my-3 text-muted-foreground"
          aria-label={`${name} 수정`}
          onClick={onEdit}
        >
          <PencilIcon />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="-my-3 text-muted-foreground"
          aria-label={`${name} 삭제`}
          onClick={onDelete}
        >
          <Trash2Icon />
        </Button>
      </div>
    </li>
  );
}

function MonthlyReadingGoalsSkeleton() {
  return (
    <div
      aria-busy
      aria-label="독서 목표를 불러오는 중"
      className="flex flex-col gap-4 py-3"
    >
      {[0, 1].map((key) => (
        <div key={key} className="flex flex-col gap-2">
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-1 w-full" />
        </div>
      ))}
    </div>
  );
}
