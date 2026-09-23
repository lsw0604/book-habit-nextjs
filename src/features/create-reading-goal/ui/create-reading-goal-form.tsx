"use client";

import { Controller } from "react-hook-form";

import {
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

import type { RequestCreateReadingGoalDTO } from "../api";
import { useCreateReadingGoalForm } from "../hooks";
import { READING_GOAL_INPUT_UNIT, toCreateReadingGoalRequest } from "../lib";
import { YEARLY_PERIOD } from "../model";

interface CreateReadingGoalFormProps {
  /**
   * 변환이 끝난 요청 바디를 받는다. 실제 화면은 `useCreateReadingGoal().mutateAsync`를
   * 넘긴다 — Promise를 반환해야 `isSubmitting`이 유지되고, reject하면 폼 하단에
   * 에러가 뜨고 입력값은 남는다(`useFormWithSchema`의 `resetOnSubmit`).
   */
  onSubmit: (payload: RequestCreateReadingGoalDTO) => Promise<unknown>;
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

export function CreateReadingGoalForm({ onSubmit }: CreateReadingGoalFormProps) {
  const {
    control,
    handleSubmit,
    setError,
    watch,
    formState: { errors, isSubmitting },
  } = useCreateReadingGoalForm();
  const unit = READING_GOAL_INPUT_UNIT[watch("metric")];

  const submit = handleSubmit(async (values) => {
    try {
      await onSubmit(toCreateReadingGoalRequest(values));
    } catch (error) {
      setError("root", {
        message: isAPIError(error) ? error.message : "목표를 만들지 못했어요.",
      });
      // resetOnSubmit이 입력값을 비우지 않도록 실패를 그대로 전파한다.
      throw error;
    }
  });

  return (
    <form
      onSubmit={(event) => {
        submit(event).catch(() => {});
      }}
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

      <Button type="submit" disabled={isSubmitting} className="self-end">
        {isSubmitting ? "저장 중…" : "목표 만들기"}
      </Button>
    </form>
  );
}
