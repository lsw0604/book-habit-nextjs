"use client";

import {
  useRef,
  type ChangeEvent,
  type ComponentProps,
  type PointerEvent,
  type ReactNode,
} from "react";

import { cn, formatDigitInput } from "@/shared/lib";

/**
 * 테두리와 상태 규칙(42px, 15px). `Input`과, 안에 `<input>`을 품는 복합 입력
 * (InputDatepicker·InputTimepicker)이 함께 쓴다.
 *
 * - 상태는 안쪽 `<input>`의 focus, disabled, `aria-invalid`를 보고 정한다.
 * - 높이는 고정하지 않고 위아래 여백 + 한 줄(24px)로 맞춘다. 한 줄보다 키가 큰 자식(아이콘
 *   버튼 등)은 `-my-1.5`로 줄 높이 안에 눕힌다.
 * - 좁은 화면에서는 16px로 둔다. iOS Safari는 그보다 작은 입력칸을 누르면 화면을 확대한다.
 */
const inputShellClassName = cn(
  "flex items-center rounded-md border border-input bg-background px-3 py-2 text-base leading-6 md:text-[0.9375rem] transition-colors",
  "focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/20",
  "has-[input:disabled]:cursor-not-allowed has-[input:disabled]:border-transparent has-[input:disabled]:bg-disabled has-[input:disabled]:text-disabled-foreground",
  "has-[[aria-invalid=true]]:border-destructive has-[[aria-invalid=true]]:ring-3 has-[[aria-invalid=true]]:ring-destructive/20",
);

interface InputProps extends Omit<ComponentProps<"input">, "className"> {
  /**
   * 글 왼쪽·오른쪽 자리. 장식 아이콘, `InputIconButton`, 단위 글자, Popover 트리거처럼
   * 무엇이든 넣을 수 있다.
   *
   * "지우기 버튼" 같은 기능을 이 컴포넌트가 따로 갖지 않는 이유: 값은 호출부가
   * 이미 알고 있으므로, 보일지 말지와 눌렀을 때 할 일을 호출부가 정하는 편이
   * 단순하다. (`rightSlot={value && <InputIconButton … onClick={clear} />}`)
   */
  leftSlot?: ReactNode;
  rightSlot?: ReactNode;
  /**
   * **숫자 전용** 포매터. 숫자만 이어 붙인 문자열을 받아 표시용 문자열을 돌려준다.
   * (예: `20250115` → `2025-01-15`)
   *
   * - `onChange`가 받는 `e.target.value`는 **포맷된 값**이다. 구분자를 뺀 값이
   *   필요하면 제출 시점에 한 번 걷어낸다.
   * - 자릿수 제한도 포매터가 한다(넘치는 숫자는 잘라낸다).
   * - 구분자는 뒤에 숫자가 있을 때만 넣는다 — `formatDigitInput` 주석 참고.
   */
  format?: (digits: string) => string;
  /** 테두리가 있는 바깥 상자용. input 자체는 `inputClassName`을 쓴다. */
  className?: string;
  inputClassName?: string;
}

/**
 * 한 줄 입력. 양쪽 자리와 숫자 포맷은 줄 때만 켜진다. 에러는 `aria-invalid`로 켠다.
 * 라벨과 에러 문구는 포함하지 않는다 — 그건 `FormInput`의 몫이다.
 *
 * `shadcn add input`은 `shared/ui/input.tsx`에 새로 만들므로, 다시 설치했다면 지우고 이
 * 파일을 쓴다.
 */
function Input({
  leftSlot,
  rightSlot,
  format,
  className,
  inputClassName,
  onChange,
  inputMode,
  ...props
}: InputProps) {
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { isComposing, inputType } = e.nativeEvent as InputEvent;

    // 한글 조합 중에 값을 갈아끼우면 조합이 깨진다. 조합이 끝난 뒤의 이벤트에서 정리된다
    if (format && !isComposing) {
      const input = e.target;
      const { value, caret } = formatDigitInput({
        rawValue: input.value,
        caret: input.selectionStart ?? input.value.length,
        inputType,
        format,
      });

      /**
       * state를 거치지 않고 DOM에 바로 쓴다. 제어·비제어 양쪽에서 동작하고,
       * 포맷 결과가 이전 값과 같아 리렌더가 없을 때도 커서가 끝으로 튀지 않는다.
       */
      input.value = value;
      // type이 number·email 등이면 selectionStart가 null이고 setSelectionRange가 던진다
      if (input.selectionStart !== null) input.setSelectionRange(caret, caret);
    }

    onChange?.(e);
  };

  const hasLeft = isFilled(leftSlot);
  const hasRight = isFilled(rightSlot);

  return (
    <div
      data-slot="input"
      // 여백은 안쪽이 갖는다. 그래야 글 둘레의 빈 곳을 눌러도 브라우저가 커서를 제자리에 놓는다.
      className={cn(inputShellClassName, "p-0", className)}
    >
      {hasLeft ? (
        <InputSlot side="left" disabled={props.disabled}>
          {leftSlot}
        </InputSlot>
      ) : null}
      <input
        data-slot="input-control"
        // 숫자 포맷이면 모바일에서 숫자 키패드를 띄운다 (호출부가 덮어쓸 수 있다)
        inputMode={inputMode ?? (format ? "numeric" : undefined)}
        className={cn(
          "w-full min-w-0 rounded-[inherit] bg-transparent py-2 outline-none placeholder:text-placeholder disabled:cursor-not-allowed",
          hasLeft ? "pl-2" : "pl-3",
          hasRight ? "pr-2" : "pr-3",
          // 자동 완성의 배경색은 input에만 칠해져, 자리가 있으면 칸이 두 색으로 나뉜다.
          "autofill:shadow-[inset_0_0_0_3rem_var(--background)] autofill:[-webkit-text-fill-color:var(--foreground)]",
          inputClassName,
        )}
        onChange={handleChange}
        {...props}
      />
      {hasRight ? (
        <InputSlot side="right" disabled={props.disabled}>
          {rightSlot}
        </InputSlot>
      ) : null}
    </div>
  );
}

/** `value && <버튼 />`처럼 넘기는 빈 문자열과 `false`는 자리를 만들지 않는다. */
const isFilled = (slot: ReactNode) =>
  slot != null && slot !== false && slot !== "";

function InputSlot({
  side,
  disabled,
  children,
}: {
  side: "left" | "right";
  disabled?: boolean;
  children: ReactNode;
}) {
  const slotRef = useRef<HTMLSpanElement>(null);

  /** 테두리 안은 모두 쓰는 자리로 보인다. 장식 아이콘을 눌러도 글을 쓸 수 있게 한다. */
  const focusInput = (event: PointerEvent<HTMLSpanElement>) => {
    const target = event.target as Element;
    // 자리에서 띄운 창(달력 등)의 이벤트도 React 트리를 따라 여기로 올라온다.
    if (!slotRef.current?.contains(target)) return;
    if (target.closest("button, a, input, select")) return;

    // 막지 않으면 뒤따르는 기본 동작이 포커스를 도로 가져간다.
    event.preventDefault();
    slotRef.current.parentElement?.querySelector("input")?.focus();
  };

  return (
    <span
      ref={slotRef}
      data-slot={`input-${side}`}
      className={cn(
        "flex shrink-0 items-center text-muted-foreground",
        side === "left" ? "pl-3" : "pr-3",
        disabled ? "cursor-not-allowed" : "cursor-text",
      )}
      onPointerDown={disabled ? undefined : focusInput}
    >
      {children}
    </span>
  );
}

export { Input, inputShellClassName };
