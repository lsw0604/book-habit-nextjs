"use client";

import { cva, type VariantProps } from "class-variance-authority";
import {
  useId,
  type ComponentProps,
  type PointerEvent,
  type ReactNode,
} from "react";

import { cn, describeTextLimit, type TextLimit } from "@/shared/lib";

/** 글씨는 쓴 글이 상세에서 보이는 모습과 같다. Input(15px)보다 큰 것도 그래서다. */
const textareaVariants = cva("", {
  variants: {
    variant: {
      /** 메모, 노트처럼 내가 쓴 글 */
      default: "text-base leading-[1.6]",
      /** 책에서 옮겨 적은 문장 */
      quote: "text-[1.0625rem] leading-[1.6] font-semibold",
      /** 칸의 설명으로 작게 보일 글. 좁은 화면에서는 iOS Safari가 확대하지 않게 16px로 둔다. */
      hint: "text-base leading-[1.6] md:text-sm md:leading-[1.6]",
    },
  },
  defaultVariants: { variant: "default" },
});

type TextareaProps = Omit<
  ComponentProps<"textarea">,
  // 브라우저의 `maxLength`는 붙여넣은 글을 말없이 자른다. `limit`을 쓴다.
  "className" | "maxLength" | "value"
> &
  VariantProps<typeof textareaVariants> & {
    /** 글 아래 왼쪽 자리. 이 칸에 무언가를 하는 `sm` 버튼을 둔다. 여백은 여기서 맞춘다. */
    footerSlot?: ReactNode;
    /** 테두리가 있는 바깥 상자용. textarea 자체는 `textareaClassName`을 쓴다. */
    className?: string;
    textareaClassName?: string;
  } & (
    | {
        /** 글자 수 상한. 넘겨도 자르지 않고 얼마나 줄일지 알린다. */
        limit: number;
        /** 글자를 세려면 지금 값을 알아야 한다. */
        value: string;
        /** 글자를 세는 법. 폼의 검사가 `length`와 다르게 셀 때만 준다. */
        countText?: (text: string) => number;
      }
    | { limit?: undefined; value?: string; countText?: undefined }
  );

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
 * 긴 글 입력. 글자 수(`limit`)와 안쪽 버튼(`footerSlot`)은 줄 때만 한 테두리 안에 나온다.
 *
 * - 테두리와 상태 규칙은 `Input`과 같고, 안쪽 어디에 포커스가 가든 바깥 테두리가 켜진다.
 * - 세 줄에서 시작해 내용만큼 늘다가 열 줄에서 멈추고 안에서 스크롤한다. 줄 수(`lh`)로
 *   잡아 글씨가 달라도 줄 수가 같다. 내용만큼 늘지 않는 브라우저에서는 손잡이로 늘린다.
 * - 라벨과 오류 문구는 포함하지 않는다. 그건 `FormTextarea`의 몫이다.
 *
 * `shadcn add textarea`로 다시 설치하면 덮어써진다.
 */
function Textarea({
  value,
  limit,
  countText,
  footerSlot,
  variant,
  className,
  textareaClassName,
  disabled,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  ...props
}: TextareaProps) {
  const limitId = useId();
  const textLimit =
    limit === undefined
      ? null
      : describeTextLimit(value ?? "", limit, countText);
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
      data-slot="textarea"
      className={cn(
        "flex w-full flex-col gap-2 rounded-md border border-input bg-background px-3 py-2.5 transition-colors",
        "focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/20",
        "has-[textarea:disabled]:border-transparent has-[textarea:disabled]:bg-disabled has-[textarea:disabled]:text-disabled-foreground",
        "has-[[aria-invalid=true]]:border-destructive has-[[aria-invalid=true]]:ring-3 has-[[aria-invalid=true]]:ring-destructive/20",
        className,
      )}
    >
      <textarea
        data-slot="textarea-control"
        className={cn(
          "field-sizing-content max-h-[10lh] min-h-[3lh] w-full min-w-0 resize-none bg-transparent outline-none not-supports-[field-sizing:content]:resize-y",
          "placeholder:font-normal placeholder:text-placeholder disabled:cursor-not-allowed",
          textareaVariants({ variant }),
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
          data-slot="textarea-footer"
          className={cn(
            "flex min-h-5 flex-wrap items-center justify-between gap-x-4 gap-y-1",
            // 아이콘은 글과 같은 줄에서 시작하고, 마우스를 올렸을 때 보이는 버튼의 면은 테두리에서
            // 왼쪽과 아래가 같은 간격(5px)으로 떨어진다. 터치 기기에서는 버튼이 44px로 커져 아래가
            // 좁아지지만 그 면이 보이지 않는다. 위아래 음수 마진은 버튼을 한 줄 높이 안에 눕힌다.
            "[&>button]:-my-1.5 [&>button]:-ml-2 [&>button]:px-2 pointer-coarse:[&>button]:-my-2.5",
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

export { Textarea };
