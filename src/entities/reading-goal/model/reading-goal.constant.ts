import { BookOpen, Clock, FileText, type LucideIcon } from "lucide-react";

import {
  READING_GOAL_METRIC,
  type ReadingGoalMetric,
} from "./reading-goal.model";

/**
 * 지표별 표시 정보. 순서가 곧 화면 정렬 순서다(`sortReadingGoals` 참고).
 *
 * `features/create-reading-goal`의 지표 선택과 이 slice의 목록 UI가 같은 라벨을
 * 써야 하므로 `MY_BOOK_STATUS_OPTIONS`처럼 entities에 둔다(골든룰 3 하향 이관).
 */
export const READING_GOAL_METRIC_OPTIONS: {
  metric: ReadingGoalMetric;
  icon: LucideIcon;
  label: string;
}[] = [
  { metric: READING_GOAL_METRIC.BOOK_COUNT, icon: BookOpen, label: "읽은 책" },
  { metric: READING_GOAL_METRIC.PAGE_COUNT, icon: FileText, label: "읽은 쪽수" },
  { metric: READING_GOAL_METRIC.MINUTES, icon: Clock, label: "독서 시간" },
];

/** 폼이 받는 단위. 독서 시간만 서버(분)와 다르다(`toReadingGoalTargetValue` 참고). */
export const READING_GOAL_INPUT_UNIT: Record<ReadingGoalMetric, string> = {
  [READING_GOAL_METRIC.BOOK_COUNT]: "권",
  [READING_GOAL_METRIC.PAGE_COUNT]: "쪽",
  [READING_GOAL_METRIC.MINUTES]: "시간",
};
