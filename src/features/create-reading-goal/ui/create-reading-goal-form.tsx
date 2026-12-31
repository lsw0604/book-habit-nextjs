"use client";

import { useRef } from "react";
import { Controller } from "react-hook-form";

import {
  READING_GOAL_INPUT_UNIT,
  READING_GOAL_METRIC_OPTIONS,
  type ReadingGoalMetric,
} from "@/entities/reading-goal";
import { isAPIError } from "@/shared/api";
import {
  Button,
  DialogBody,
  DialogFooter,
  DialogForm,
  FieldError,
  FieldGroup,
  FormInput,
  FormSelect,
  type FormSelectOption,
  useDialogCloseLock,
} from "@/shared/ui";

import { useCreateReadingGoal, useCreateReadingGoalForm } from "../hooks";
import {
  getCreateReadingGoalErrorMessage,
  toCreateReadingGoalRequest,
} from "../lib";
import {
  YEARLY_PERIOD,
  type CreateReadingGoalFormValues,
  type ReadingGoalMonth,
} from "../model";

interface CreateReadingGoalFormProps {
  /** 넘기면 그 달의 목표만 만들고, 연도와 기간은 묻지 않는다. */
  month?: ReadingGoalMonth;
  /** 고를 수 있는 지표. 이미 만든 지표를 빼면 409를 미리 피할 수 있다. 기본은 전부다. */
  metrics?: readonly ReadingGoalMetric[];
  onSaved: () => void;
  /** `Dialog` 안에 넣을 때 넘긴다. 취소 버튼이 생긴다. */
  onCancel?: () => void;
}

const METRIC_OPTIONS: FormSelectOption<ReadingGoalMetric>[] =
  READING_GOAL_METRIC_OPTIONS.map(({ metric, label }) => ({
    value: metric,
    label,
  }));

const PERIOD_OPTIONS: FormSelectOption<number>[] = [
  { value: YEARLY_PERIOD, label: "연간" },
  ...Array.from({ length: 12 }, (_, index) => ({
    value: index + 1,
    label: `${index + 1}월`,
  })),
];

/** 올해를 가운데 두고 앞뒤 1년. 지난 목표를 소급 기록할 일은 드물다. */
function getYearOptions(today = new Date()): FormSelectOption<number>[] {
  const year = today.getFullYear();
  return [year - 1, year, year + 1].map((value) => ({
    value,
    label: `${value}년`,
  }));
}

/** 독서 목표를 만드는 폼. 저장하면 다음 목표를 이어서 만들 수 있게 비운다. */
export function CreateReadingGoalForm({
  month,
  metrics,
  onSaved,
  onCancel,
}: CreateReadingGoalFormProps) {
  const metricOptions = metrics
    ? METRIC_OPTIONS.filter(({ value }) => metrics.includes(value))
    : METRIC_OPTIONS;
  const {
    control,
    handleSubmit,
    setError,
    resetForm,
    watch,
    formState: { errors },
  } = useCreateReadingGoalForm({
    ...(month && { year: month.year, period: month.month }),
    ...(metricOptions[0] && { metric: metricOptions[0].value }),
  });
  const { mutateAsync: createReadingGoal, isPending: isSaving } =
    useCreateReadingGoal();
  const unit = READING_GOAL_INPUT_UNIT[watch("metric")];

  // 저장 중에 창이 닫히면 실패해도 안내를 볼 수 없다.
  useDialogCloseLock(isSaving);

  // 버튼이 꺼지기 전에 연달아 누르면 두 번째 요청이 409로 실패해, 만들었는데도 오류가 보인다.
  const isSavingRef = useRef(false);

  const save = async (values: CreateReadingGoalFormValues) => {
    if (isSavingRef.current) return;
    isSavingRef.current = true;

    try {
      await createReadingGoal(toCreateReadingGoalRequest(values));
    } catch (error) {
      if (isAPIError(error) && error.isCanceled) return;

      setError("root", { message: getCreateReadingGoalErrorMessage(error) });
      return;
    } finally {
      isSavingRef.current = false;
    }

    // `resetOnSubmit`을 쓰면 위에서 걸러진 두 번째 제출도 성공으로 보고 폼을 비운다.
    resetForm();
    onSaved();
  };

  return (
    <DialogForm onSubmit={(event) => handleSubmit(save)(event)} noValidate>
      <DialogBody>
        <FieldGroup>
          {month ? null : (
            <div className="grid grid-cols-2 gap-4">
              <Controller
                name="year"
                control={control}
                render={({ field }) => (
                  <FormSelect
                    id="reading-goal-year"
                    label="연도"
                    value={field.value}
                    onChange={(value) => value !== null && field.onChange(value)}
                    options={getYearOptions()}
                  />
                )}
              />
              <Controller
                name="period"
                control={control}
                render={({ field }) => (
                  <FormSelect
                    id="reading-goal-period"
                    label="기간"
                    value={field.value}
                    onChange={(value) => value !== null && field.onChange(value)}
                    options={PERIOD_OPTIONS}
                  />
                )}
              />
            </div>
          )}

          <Controller
            name="metric"
            control={control}
            render={({ field }) => (
              <FormSelect
                id="reading-goal-metric"
                label="지표"
                value={field.value}
                onChange={(value) => value !== null && field.onChange(value)}
                options={metricOptions}
              />
            )}
          />

          <Controller
            name="targetValue"
            control={control}
            render={({ field }) => (
              <FormInput
                id="reading-goal-target"
                label="목표"
                // 단위는 칸 안에만 보인다. 낭독기에는 칸의 이름으로 알린다.
                aria-label={`목표 (${unit})`}
                inputMode="numeric"
                rightSlot={
                  <span className="text-sm" aria-hidden="true">
                    {unit}
                  </span>
                }
                inputClassName="text-right tabular-nums"
                placeholder="예: 20"
                error={errors.targetValue?.message}
                {...field}
              />
            )}
          />
        </FieldGroup>
      </DialogBody>

      {errors.root && (
        <FieldError className="whitespace-pre-line">
          {errors.root.message}
        </FieldError>
      )}

      <DialogFooter>
        {onCancel ? (
          <Button
            type="button"
            variant="secondary"
            disabled={isSaving}
            onClick={onCancel}
          >
            취소
          </Button>
        ) : null}
        <Button type="submit" disabled={isSaving}>
          {isSaving ? "저장 중…" : "목표 만들기"}
        </Button>
      </DialogFooter>
    </DialogForm>
  );
}
