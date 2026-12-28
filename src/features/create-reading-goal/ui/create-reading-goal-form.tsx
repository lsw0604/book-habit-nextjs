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
  FieldError,
  FieldGroup,
  FormInput,
  FormSelect,
  type FormSelectOption,
} from "@/shared/ui";

import { useCreateReadingGoal, useCreateReadingGoalForm } from "../hooks";
import {
  getCreateReadingGoalErrorMessage,
  toCreateReadingGoalRequest,
} from "../lib";
import { YEARLY_PERIOD, type CreateReadingGoalFormValues } from "../model";

interface CreateReadingGoalFormProps {
  onSaved: () => void;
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
export function CreateReadingGoalForm({ onSaved }: CreateReadingGoalFormProps) {
  const {
    control,
    handleSubmit,
    setError,
    resetForm,
    watch,
    formState: { errors },
  } = useCreateReadingGoalForm();
  const { mutateAsync: createReadingGoal, isPending: isSaving } =
    useCreateReadingGoal();
  const unit = READING_GOAL_INPUT_UNIT[watch("metric")];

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
    <form
      onSubmit={(event) => handleSubmit(save)(event)}
      noValidate
      className="flex flex-col gap-4"
    >
      <FieldGroup>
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

        <Controller
          name="metric"
          control={control}
          render={({ field }) => (
            <FormSelect
              id="reading-goal-metric"
              label="지표"
              value={field.value}
              onChange={(value) => value !== null && field.onChange(value)}
              options={METRIC_OPTIONS}
            />
          )}
        />

        <Controller
          name="targetValue"
          control={control}
          render={({ field }) => (
            <FormInput
              id="reading-goal-target"
              label={`목표 (${unit})`}
              inputMode="numeric"
              placeholder="예: 20"
              error={errors.targetValue?.message}
              {...field}
            />
          )}
        />
      </FieldGroup>

      {errors.root && (
        <FieldError className="whitespace-pre-line">
          {errors.root.message}
        </FieldError>
      )}

      <Button type="submit" disabled={isSaving} className="self-end">
        {isSaving ? "저장 중…" : "목표 만들기"}
      </Button>
    </form>
  );
}
