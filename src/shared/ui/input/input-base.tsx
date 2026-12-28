"use client";

import type { LucideIcon } from "lucide-react";
import type { ChangeEvent, ComponentProps, ReactNode } from "react";

import { cn, formatDigitInput } from "@/shared/lib";

import { Button } from "../button";

import { inputShellClassName } from "./input";

interface InputBaseProps extends Omit<ComponentProps<"input">, "className"> {
  /**
   * 입력 왼쪽·오른쪽에 놓이는 자리. 장식 아이콘, `InputIconButton`,
   * Popover 트리거처럼 무엇이든 넣을 수 있다.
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
  /** 바깥 껍데기용. input 자체는 `inputClassName`을 쓴다 (`FormInput`과 같은 규칙) */
  className?: string;
  inputClassName?: string;
}

/**
 * 좌우 슬롯과 숫자 포매터를 가진 기본 입력.
 *
 * 껍데기는 `Input`과 같은 규정(`inputShellClassName`)을 쓰므로 높이·focus·
 * disabled·error 표현이 `Input`과 같다. 에러는 `aria-invalid`로 켠다.
 * 라벨과 에러 문구는 포함하지 않는다 — 그건 `FormInput`의 몫이다.
 */
function InputBase({
  leftSlot,
  rightSlot,
  format,
  className,
  inputClassName,
  onChange,
  inputMode,
  ...props
}: InputBaseProps) {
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

  return (
    <div
      data-slot="input-base"
      className={cn(inputShellClassName, "gap-2", className)}
    >
      {leftSlot != null && leftSlot !== false && (
        <span
          data-slot="input-base-left"
          className="flex shrink-0 items-center text-muted-foreground"
        >
          {leftSlot}
        </span>
      )}
      <input
        data-slot="input-base-control"
        // 숫자 포맷이면 모바일에서 숫자 키패드를 띄운다 (호출부가 덮어쓸 수 있다)
        inputMode={inputMode ?? (format ? "numeric" : undefined)}
        className={cn(
          "w-full min-w-0 bg-transparent outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed",
          inputClassName,
        )}
        onChange={handleChange}
        {...props}
      />
      {rightSlot != null && rightSlot !== false && (
        <span
          data-slot="input-base-right"
          className="flex shrink-0 items-center text-muted-foreground"
        >
          {rightSlot}
        </span>
      )}
    </div>
  );
}

interface InputIconButtonProps extends Omit<
  ComponentProps<typeof Button>,
  "children" | "variant" | "size" | "aria-label"
> {
  icon: LucideIcon;
  /** 아이콘만 있는 버튼이라 접근성 이름이 필수다 */
  label: string;
}

/**
 * `InputBase` 슬롯에 넣는 표준 아이콘 버튼 (36×36px, 아이콘 16px).
 *
 * 껍데기의 한 줄(24px)보다 크므로 음수 마진으로 줄 높이 안에 눕히고, 놓인 쪽
 * 가장자리로 붙인다. 슬롯 밖에서 쓰면 가장자리 마진은 걸리지 않는다.
 * 나머지 props는 버튼에 그대로 전달되므로 `PopoverTrigger`의 `render`로도 쓸 수 있다.
 */
function InputIconButton({
  icon: Icon,
  label,
  className,
  type = "button",
  ...props
}: InputIconButtonProps) {
  return (
    <Button
      type={type}
      variant="ghost"
      size="icon-sm"
      aria-label={label}
      className={cn(
        "-my-1.5 text-muted-foreground hover:text-foreground",
        "in-data-[slot=input-base-left]:-mr-1 in-data-[slot=input-base-left]:-ml-2",
        "in-data-[slot=input-base-right]:-mr-2 in-data-[slot=input-base-right]:-ml-1",
        // 비활성 버튼은 껍데기의 비활성 배경 위에 놓이므로 자기 배경을 칠하지 않는다
        "disabled:bg-transparent",
        className,
      )}
      {...props}
    >
      <Icon className="size-4" aria-hidden="true" />
    </Button>
  );
}

export { InputBase, InputIconButton };
