"use client";

import type { ComponentProps, ReactNode } from "react";

import { cn, describeTextLimit, type TextLimit } from "@/shared/lib";

import { FieldError } from "./field";
import { Label } from "./label";
import { Textarea } from "./textarea";

interface FormTextareaProps extends Omit<
  ComponentProps<"textarea">,
  // 브라우저의 `maxLength`는 붙여넣은 글을 말없이 자른다. `limit`을 쓴다.
  "maxLength"
> {
  /** 라벨, 안내, 오류를 칸과 잇는 데 쓴다. */
  id: string;
  label: string;
  value: string;
  /** 글자 수 상한. 넘겨도 자르지 않고 얼마나 줄일지 알린다. */
  limit: number;
  /** 무엇을 쓰는 칸인지. 라벨 아래에 놓인다. */
  hint?: string;
  /** 라벨 오른쪽 끝의 버튼 하나. */
  labelAction?: ReactNode;
  /** 폼 검증 오류. 글자 수가 넘친 동안에는 더 구체적인 안내가 있어 보이지 않는다. */
  error?: string;
  /** 바깥 wrapper용. 칸 자체는 `textareaClassName`을 쓴다. */
  className?: string;
  textareaClassName?: string;
}

const COUNT_CLASS_NAMES: Record<TextLimit["state"], string> = {
  ok: "text-muted-foreground",
  near: "text-warning-text",
  over: "text-destructive-text",
};

/** 글자마다 읽으면 쓰는 데 방해가 된다. 상태가 바뀔 때만 한 번 읽어 준다. */
const ANNOUNCEMENTS: Record<TextLimit["state"], string> = {
  ok: "",
  near: "글자 수 제한에 가까워졌어요.",
  over: "글자 수 제한을 넘었어요.",
};

/** 라벨, 안내, 글자 수, 오류를 갖춘 긴 글 입력칸. */
export function FormTextarea({
  id,
  label,
  value,
  limit,
  hint,
  labelAction,
  error,
  className,
  textareaClassName,
  ...props
}: FormTextareaProps) {
  const { length, state, message } = describeTextLimit(value, limit);
  const formError = state === "over" ? undefined : error;
  const noteId = `${id}-note`;
  const hintId = `${id}-hint`;
  const countId = `${id}-count`;

  return (
    <div className={cn("flex w-full flex-col gap-2", className)}>
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor={id}>{label}</Label>
        {labelAction}
      </div>
      {hint ? (
        <p id={hintId} className="text-sm leading-normal text-muted-foreground">
          {hint}
        </p>
      ) : null}

      <Textarea
        {...props}
        id={id}
        value={value}
        className={textareaClassName}
        aria-invalid={state === "over" || !!formError}
        aria-describedby={[
          hint && hintId,
          (formError || message) && noteId,
          countId,
        ]
          .filter(Boolean)
          .join(" ")}
      />

      <div className="flex items-start justify-between gap-4 text-[0.8125rem] leading-normal">
        {formError ? (
          <FieldError id={noteId} className="text-[0.8125rem]">
            {formError}
          </FieldError>
        ) : (
          <p id={noteId} className={COUNT_CLASS_NAMES[state]}>
            {message}
          </p>
        )}
        <p
          id={countId}
          className={cn("shrink-0 tabular-nums", COUNT_CLASS_NAMES[state])}
        >
          <span className="sr-only">글자 수 </span>
          {`${length.toLocaleString("ko-KR")} / ${limit.toLocaleString("ko-KR")}`}
        </p>
      </div>
      <span role="status" className="sr-only">
        {ANNOUNCEMENTS[state]}
      </span>
    </div>
  );
}
