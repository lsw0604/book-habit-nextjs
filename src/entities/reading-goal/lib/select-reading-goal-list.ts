import type { ReadingGoalDTO } from "../api";
import { READING_GOAL_METRIC_OPTIONS, type ReadingGoal } from "../model";
import { toReadingGoalViewModel } from "./reading-goal.mapper";

const METRIC_ORDER = READING_GOAL_METRIC_OPTIONS.map(({ metric }) => metric);

/**
 * 최근 연도 → 연간 목표 → 1월부터 월간 목표 → 지표 순. 명세가 정렬을 보장하지
 * 않아 FE가 고정한다 — 연간과 월간이 섞여 오면 "올해 목표"를 먼저 찾아야 한다.
 */
const compareReadingGoals = (a: ReadingGoal, b: ReadingGoal): number =>
  b.year - a.year ||
  (a.month ?? 0) - (b.month ?? 0) ||
  METRIC_ORDER.indexOf(a.metric) - METRIC_ORDER.indexOf(b.metric);

/**
 * 페이지네이션이 없는 배열이라 `meta`가 없다(reading-log·my-book-review와 다른 점).
 * 모듈 레벨에 둬 참조를 고정한다(인라인 화살표는 렌더마다 새 함수라 TanStack Query가
 * 재사용 못 한다).
 */
export const selectReadingGoalList = (data: ReadingGoalDTO[]): ReadingGoal[] =>
  data.map(toReadingGoalViewModel).sort(compareReadingGoals);
