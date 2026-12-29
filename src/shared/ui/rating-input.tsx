"use client";

import { StarIcon } from "lucide-react";
import {
  useImperativeHandle,
  useRef,
  useState,
  type KeyboardEvent,
  type Ref,
} from "react";

import { cn } from "@/shared/lib";

import { Button } from "./button";

/** 별 개수의 뜻. 사람마다 다르게 읽는 숫자 대신 말로 고르게 한다. */
const RATING_LABELS: Record<number, string> = {
  1: "별로였어요",
  2: "아쉬웠어요",
  3: "괜찮았어요",
  4: "좋았어요",
  5: "최고였어요",
};

const STARS = [1, 2, 3, 4, 5];
const MAX = STARS.length;

/** `focus()`는 Tab이 멈추는 별, 즉 고른 별로 간다. 아직 매기지 않았으면 첫 별이다. */
export interface RatingInputHandle {
  /** `star`를 주면 그 별로 간다. */
  focus: (star?: number) => void;
}

interface RatingInputProps {
  "aria-label": string;
  /** 0~5. 0은 "아직 매기지 않음"이다. */
  value: number;
  /** 매기기 전에 별 옆에서 묻는 말. 매기면 그 자리에 별의 뜻이 온다. */
  prompt: string;
  /** 값이 달라질 때만 부른다. 지우면 0이다. */
  onChange: (value: number) => void;
  /** 저장하는 동안 막는다. 포커스를 잃지 않게 `disabled` 속성은 쓰지 않는다. */
  disabled?: boolean;
  className?: string;
  ref?: Ref<RatingInputHandle>;
}

/**
 * 별점 고르기. 고르는 즉시 저장하는 화면에서 쓴다.
 *
 * 화살표는 보통의 라디오와 달리 값을 바꾸지 않고 미리 보이기만 한다. 바로 바꾸면 별 네
 * 개를 고르는 동안 저장이 네 번 일어난다. Enter나 Space로 정한다.
 */
export function RatingInput({
  "aria-label": ariaLabel,
  value,
  prompt,
  onChange,
  disabled = false,
  className,
  ref,
}: RatingInputProps) {
  const groupRef = useRef<HTMLDivElement>(null);
  /** 마우스를 올렸거나 화살표로 옮겨 간 별. 정하거나 벗어나면 비운다. */
  const [preview, setPreview] = useState<number | null>(null);

  const shown = preview ?? value;

  const focusStar = (star: number) =>
    groupRef.current
      ?.querySelectorAll<HTMLButtonElement>("[role=radio]")
      [star - 1]?.focus();

  useImperativeHandle(ref, () => ({
    focus: (star = value || 1) => focusStar(star),
  }));

  const select = (next: number) => {
    // 저장에 실패해 되돌아왔을 때 미리 보기가 남아 있으면 저장된 것처럼 보인다.
    setPreview(null);
    if (!disabled && next !== value) onChange(next);
  };

  const handleKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    star: number,
  ) => {
    const targets: Record<string, number> = {
      ArrowRight: Math.min(star + 1, MAX),
      ArrowUp: Math.min(star + 1, MAX),
      ArrowLeft: Math.max(star - 1, 1),
      ArrowDown: Math.max(star - 1, 1),
      Home: 1,
      End: MAX,
    };
    const target = targets[event.key];
    if (target === undefined) return;

    event.preventDefault();
    focusStar(target);
    if (!disabled) setPreview(target);
  };

  return (
    <div
      className={cn("flex flex-wrap items-center gap-x-2", className)}
      onBlur={() => setPreview(null)}
    >
      <div
        ref={groupRef}
        role="radiogroup"
        aria-label={ariaLabel}
        aria-disabled={disabled}
        // 첫 별이 위아래 글과 같은 줄에서 시작하게, 버튼 안쪽 여백만큼 당긴다.
        className="-ml-1.25 flex pointer-coarse:-ml-2.25"
        onPointerLeave={() => setPreview(null)}
      >
        {STARS.map((star) => (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={star === value}
            aria-disabled={disabled}
            aria-label={`별 ${star}개, ${RATING_LABELS[star]}`}
            tabIndex={star === (value || 1) ? 0 : -1}
            className="flex size-9 items-center justify-center rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring aria-disabled:cursor-not-allowed pointer-coarse:size-11"
            onClick={() => select(star)}
            onKeyDown={(event) => handleKeyDown(event, star)}
            // enter로 받으면, 버튼을 눌러 별을 열 때 마우스 아래에 생긴 별이 채워진 채 열린다.
            onPointerMove={(event) => {
              if (event.pointerType === "mouse" && !disabled) setPreview(star);
            }}
          >
            <StarIcon
              aria-hidden
              strokeWidth={1.5}
              className={cn(
                "size-6.5 transition-colors duration-120 motion-reduce:transition-none",
                star <= shown
                  ? "fill-foreground text-foreground"
                  : "fill-transparent text-input",
              )}
            />
          </button>
        ))}
      </div>

      <span
        aria-hidden
        // "지우기"가 생겨도 아래 내용이 밀리지 않게 그 버튼만큼 높이를 잡아 둔다.
        className="flex min-h-9 items-center text-[0.9375rem] leading-normal font-semibold text-foreground pointer-coarse:min-h-11"
      >
        {RATING_LABELS[shown] ?? prompt}
      </span>

      {value > 0 ? (
        <Button
          variant="ghost"
          size="sm"
          aria-label="별점 지우기"
          aria-disabled={disabled}
          // 별과 붙어 있으면 잘못 누르기 쉬워 오른쪽 끝에 둔다.
          className="-mr-2 ml-auto px-2 text-muted-foreground"
          onClick={() => {
            if (disabled) return;
            // 지우면 이 버튼이 사라진다. 포커스가 문서 처음으로 튀지 않게 먼저 옮긴다.
            focusStar(1);
            select(0);
          }}
        >
          지우기
        </Button>
      ) : null}
    </div>
  );
}
