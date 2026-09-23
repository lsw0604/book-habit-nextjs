import type { ReactNode } from "react";

import { READING_GOAL_METRIC_OPTIONS, type ReadingGoal } from "../model";

interface ReadingGoalListProps {
  goals: readonly ReadingGoal[];
  /** 항목 우측 액션 슬롯(수정·삭제 등). entities는 features를 참조할 수 없어(architecture.md 골든룰 2) 자리만 비워둔다. */
  renderActions?: (goal: ReadingGoal) => ReactNode;
}

/**
 * 독서 목표 목록. Card로 감싸지 않고 `divide-y`로 나열한다(DESIGN.md ④ — 리스트는 플랫 로우).
 *
 * 목표치만 보여주고 진행 바는 그리지 않는다 — BE가 달성량을 내려주지 않아서다
 * (`ReadingGoal` 주석 참고). 값이 없는 바를 0%로 그리면 거짓말이 된다(DESIGN.md ④ Progress).
 * 없음·로딩·에러는 호출부(view)가 EmptyState/Skeleton으로 맡는다.
 */
export function ReadingGoalList({ goals, renderActions }: ReadingGoalListProps) {
  return (
    <ul className="divide-y divide-border">
      {goals.map((goal) => (
        <ReadingGoalListItem
          key={goal.id}
          goal={goal}
          renderActions={renderActions}
        />
      ))}
    </ul>
  );
}

function ReadingGoalListItem({
  goal,
  renderActions,
}: {
  goal: ReadingGoal;
  renderActions?: (goal: ReadingGoal) => ReactNode;
}) {
  const option = READING_GOAL_METRIC_OPTIONS.find(
    ({ metric }) => metric === goal.metric,
  );
  const Icon = option?.icon;

  return (
    <li className="flex items-center gap-4 py-3">
      {Icon ? (
        <Icon
          size={20}
          strokeWidth={2}
          className="shrink-0 text-muted-foreground"
          aria-hidden
        />
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <h4 className="text-sm leading-normal font-medium text-foreground">
          {option?.label}
        </h4>
        <p className="text-xs leading-[1.4] font-medium text-muted-foreground">
          {goal.month === null
            ? `${goal.periodLabel} 연간 목표`
            : `${goal.periodLabel} 목표`}
        </p>
      </div>

      <span className="shrink-0 font-mono text-base leading-[1.2] font-bold text-title">
        {goal.targetLabel}
      </span>

      {renderActions ? (
        <div className="flex shrink-0 items-center gap-1">
          {renderActions(goal)}
        </div>
      ) : null}
    </li>
  );
}
