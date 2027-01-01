"use client";

import type { ComponentProps } from "react";

import { cn, describeTextLimit } from "@/shared/lib";

import { FieldError } from "./field";
import { Label } from "./label";
import { Textarea } from "./textarea";

type FormTextareaProps = ComponentProps<typeof Textarea> & {
  /** 라벨, 설명, 오류를 칸과 잇는 데 쓴다. */
  id: string;
  label: string;
  /** 무엇을 쓰는 칸인지. 라벨 아래에 놓인다. */
  hint?: string;
  /** 비워도 되는 칸이면 라벨 옆에 "선택"을 붙인다. */
  optional?: boolean;
  /** 폼 검증 오류. 글자 수가 넘친 동안에는 칸 안에 더 구체적인 안내가 있어 보이지 않는다. */
  error?: string;
};

/** 라벨, 설명, 오류 문구를 갖춘 긴 글 입력칸. `className`은 바깥 wrapper에 붙는다. */
export function FormTextarea({
  id,
  label,
  hint,
  optional,
  error,
  className,
  ...props
}: FormTextareaProps) {
  const isOverLimit =
    props.limit !== undefined &&
    describeTextLimit(props.value, props.limit, props.countText).state ===
      "over";
  const formError = isOverLimit ? undefined : error;
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;

  return (
    <div className={cn("flex w-full flex-col gap-2", className)}>
      <Label htmlFor={id}>
        {label}
        {/* 공백이 없으면 스크린 리더가 "메모선택"으로 붙여 읽는다. flex라 화면에는 드러나지 않는다. */}
        {optional ? (
          <>
            {" "}
            <span className="font-normal text-muted-foreground">선택</span>
          </>
        ) : null}
      </Label>
      {hint ? (
        <p
          id={hintId}
          className="text-sm leading-normal whitespace-pre-line text-muted-foreground"
        >
          {hint}
        </p>
      ) : null}
      <Textarea
        id={id}
        aria-invalid={!!formError}
        aria-describedby={
          [hint && hintId, formError && errorId].filter(Boolean).join(" ") ||
          undefined
        }
        {...props}
      />
      {formError ? <FieldError id={errorId}>{formError}</FieldError> : null}
    </div>
  );
}
