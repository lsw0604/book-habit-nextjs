/**
 * `PATCH /api/reading-goal/{id}` 바디(`UpdateReadingGoalDto`). 연도·월·지표는 목표의
 * 정체성이라 바꿀 수 없다.
 */
export interface RequestUpdateReadingGoalDTO {
  /** 1 이상의 정수. `MINUTES`면 분 단위다. */
  targetValue: number;
}
