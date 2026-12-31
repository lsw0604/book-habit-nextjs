"use client";

import { useRef } from "react";
import { Controller } from "react-hook-form";

import {
  READING_GOAL_INPUT_UNIT,
  toReadingGoalInputValue,
  type ReadingGoal,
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
  useDialogCloseLock,
} from "@/shared/ui";

import { useUpdateReadingGoal, useUpdateReadingGoalForm } from "../hooks";
import { toUpdateReadingGoalRequest } from "../lib";
import type { UpdateReadingGoalFormValues } from "../model";

interface UpdateReadingGoalFormProps {
  goal: ReadingGoal;
  onSaved: () => void;
  onCancel: () => void;
}

/** 목표 값 수정 폼. `Dialog` 안에 넣어 쓴다. */
export function UpdateReadingGoalForm({
  goal,
  onSaved,
  onCancel,
}: UpdateReadingGoalFormProps) {
  const initialValue = toReadingGoalInputValue(goal.metric, goal.targetValue);
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useUpdateReadingGoalForm(initialValue);
  const { mutateAsync: updateReadingGoal, isPending: isSaving } =
    useUpdateReadingGoal();

  const unit = READING_GOAL_INPUT_UNIT[goal.metric];

  // 저장 중에 창이 닫히면 실패해도 안내를 볼 수 없다.
  useDialogCloseLock(isSaving);

  // 버튼이 꺼지기 전에 연달아 누른 두 번째 제출을 막는다.
  const isSavingRef = useRef(false);

  const save = async (values: UpdateReadingGoalFormValues) => {
    if (isSavingRef.current) return;

    // 90분 목표는 2시간으로 보인다. 고치지 않았는데 보내면 120분으로 바뀐다.
    if (values.targetValue === initialValue) {
      onSaved();
      return;
    }

    isSavingRef.current = true;

    try {
      await updateReadingGoal({
        id: goal.id,
        payload: toUpdateReadingGoalRequest(goal.metric, values),
      });
    } catch (error) {
      if (isAPIError(error) && error.isCanceled) return;

      setError("root", {
        message: isAPIError(error)
          ? error.userMessage
          : "목표를 저장하지 못했어요.",
      });
      return;
    } finally {
      isSavingRef.current = false;
    }

    onSaved();
  };

  return (
    <DialogForm onSubmit={(event) => handleSubmit(save)(event)} noValidate>
      <DialogBody>
        <FieldGroup>
          <Controller
            name="targetValue"
            control={control}
            render={({ field }) => (
              <FormInput
                id="update-reading-goal-target"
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
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
          disabled={isSaving}
        >
          취소
        </Button>
        <Button type="submit" disabled={isSaving}>
          {isSaving ? "저장 중…" : "저장"}
        </Button>
      </DialogFooter>
    </DialogForm>
  );
}
