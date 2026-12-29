"use client";

import {
  useId,
  type ComponentProps,
  type PointerEvent,
  type ReactNode,
} from "react";

import { cn, describeTextLimit, type TextLimit } from "@/shared/lib";

import { textareaVariants, type TextareaVariantProps } from "./textarea";

interface TextareaBaseProps
  extends
    Omit<
      ComponentProps<"textarea">,
      // 브라우저의 `maxLength`는 붙여넣은 글을 말없이 자른다. `limit`을 쓴다.
      "className" | "maxLength"
    >,
    TextareaVariantProps {
  value: string;
  /** 글자 수 상한. 넘겨도 자르지 않고 얼마나 줄일지 알린다. */
  limit?: number;
  /** 글 아래 왼쪽 자리. 이 칸에 무언가를 하는 버튼을 둔다. */
  footerSlot?: ReactNode;
  /** 바깥 껍데기용. textarea 자체는 `textareaClassName`을 쓴다 (`InputBase`와 같은 규칙) */
  className?: string;
  textareaClassName?: string;
}

const LIMIT_CLASS_NAMES: Record<TextLimit["state"], string> = {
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

/**
 * 글과 버튼, 남은 글자 수를 한 테두리에 담는 긴 글 입력(DESIGN.md Textarea의 컴포저).
 *
 * 안쪽 어디에 포커스가 가든 바깥 테두리가 켜진다. 라벨과 오류 문구는 포함하지 않는다 —
 * 그건 `FormTextarea`의 몫이다.
 */
function TextareaBase({
  value,
  limit,
  footerSlot,
  variant,
  className,
  textareaClassName,
  disabled,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  ...props
}: TextareaBaseProps) {
  const limitId = useId();
  const textLimit =
    limit === undefined ? null : describeTextLimit(value, limit);
  const hasFooterSlot = footerSlot != null && footerSlot !== false;

  /** 테두리 안은 모두 쓰는 자리로 보인다. 아래 빈 곳을 눌러도 이어 쓸 수 있게 한다. */
  const focusTextarea = (event: PointerEvent<HTMLDivElement>) => {
    if ((event.target as Element).closest("button, a")) return;
    // 막지 않으면 뒤따르는 기본 동작이 포커스를 도로 가져간다.
    event.preventDefault();
    event.currentTarget.parentElement?.querySelector("textarea")?.focus();
  };

  return (
    <div
      data-slot="textarea-base"
      className={cn(
        "flex w-full flex-col gap-2 rounded-md border border-input bg-background px-3 py-2.5 transition-colors",
        "focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/20",
        "has-[textarea:disabled]:border-transparent has-[textarea:disabled]:bg-disabled has-[textarea:disabled]:text-disabled-foreground",
        "has-[[aria-invalid=true]]:border-destructive has-[[aria-invalid=true]]:ring-3 has-[[aria-invalid=true]]:ring-destructive/20",
        className,
      )}
    >
      <textarea
        data-slot="textarea-base-control"
        className={cn(
          textareaVariants({ variant }),
          "max-h-[10lh] min-h-[3lh] bg-transparent",
          textareaClassName,
        )}
        value={value}
        disabled={disabled}
        aria-invalid={textLimit?.state === "over" ? true : ariaInvalid}
        aria-describedby={
          [ariaDescribedBy, textLimit && limitId].filter(Boolean).join(" ") ||
          undefined
        }
        {...props}
      />

      {textLimit || hasFooterSlot ? (
        <div
          data-slot="textarea-base-footer"
          className={cn(
            "flex min-h-5 flex-wrap items-center justify-between gap-x-4 gap-y-1",
            disabled ? "cursor-not-allowed" : "cursor-text",
          )}
          onPointerDown={disabled ? undefined : focusTextarea}
        >
          {hasFooterSlot ? footerSlot : null}
          {textLimit ? (
            <p
              id={limitId}
              className={cn(
                "ml-auto flex gap-2 text-[0.8125rem] leading-5 tabular-nums",
                disabled ? undefined : LIMIT_CLASS_NAMES[textLimit.state],
              )}
            >
              {textLimit.message ? <span>{textLimit.message}</span> : null}
              <span>
                <span className="sr-only">글자 수 </span>
                {`${textLimit.length.toLocaleString("ko-KR")} / ${limit?.toLocaleString("ko-KR")}`}
              </span>
            </p>
          ) : null}
        </div>
      ) : null}

      {textLimit ? (
        <span role="status" className="sr-only">
          {ANNOUNCEMENTS[textLimit.state]}
        </span>
      ) : null}
    </div>
  );
}

export { TextareaBase };
