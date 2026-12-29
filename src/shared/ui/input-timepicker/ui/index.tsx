"use client";

import { ClockIcon } from "lucide-react";
import { type Ref, useId, useImperativeHandle, useRef } from "react";

import { FieldError as ErrorMessage } from "@/shared/ui/field";
import { inputShellClassName } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { cn } from "@/shared/lib";

import { useTimepicker } from "../hooks";

import { TimeInput } from "./time-input";

interface InputTimepickerProps {
  value: Date | undefined;
  onChange: (date: Date | undefined) => void;
  id?: string;
  className?: string;
  label?: string;
  /** 에러 메시지. 존재하면 aria-invalid가 켜지고 메시지가 렌더링된다. */
  error?: string;
  disabled?: boolean;
  /** 초 단위까지 입력받을지. 대부분의 화면은 분 단위면 충분하다 */
  showSeconds?: boolean;
  /**
   * 마지막 칸(분, `showSeconds`면 초)까지 다 치면 부른다. 다음 칸으로 옮기는 일은 호출부가 한다.
   * 없으면 마지막 칸을 다 친 뒤 시 칸으로 돌아간다.
   */
  onComplete?: () => void;
  /** 폼 라이브러리가 넘긴 ref는 첫 칸(시)에 연결한다 */
  ref?: Ref<HTMLInputElement>;
}

function InputTimepicker({
  value,
  onChange,
  id,
  className,
  label,
  error,
  disabled,
  showSeconds = false,
  onComplete,
  ref,
}: InputTimepickerProps) {
  const hourRef = useRef<HTMLInputElement>(null);
  const minuteRef = useRef<HTMLInputElement>(null);
  const secondRef = useRef<HTMLInputElement>(null);

  /**
   * 한 화면에 여러 개가 놓이므로 id는 인스턴스마다 달라야 한다.
   * 예전에는 분·초가 "minutes"/"seconds"로 고정돼 있어
   * 시작/종료 시간을 함께 그리면 같은 id가 중복됐다.
   */
  const generatedId = useId();
  const baseId = id ?? generatedId;
  const hourId = `${baseId}-hours`;
  const errorId = `${baseId}-error`;

  useImperativeHandle(ref, () => hourRef.current as HTMLInputElement);

  const { hour, minute, second, setTime, stepTime } = useTimepicker({
    date: value,
    setDate: onChange,
  });

  /**
   * 에러 상태는 wrapper가 아니라 각 칸(input)에 건다.
   * 스크린리더는 포커스된 input의 속성만 읽고, 껍데기 스타일도
   * `has-[[aria-invalid=true]]`로 안쪽 input을 본다.
   */
  const errorProps = {
    "aria-invalid": !!error,
    "aria-describedby": error ? errorId : undefined,
  };

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {label && <Label htmlFor={hourId}>{label}</Label>}
      <div
        data-slot="input-timepicker"
        className={cn(inputShellClassName, "tabular-nums")}
      >
        {/* 시각과 떨어진 빈 곳을 눌러도 쓸 수 있게, 아이콘부터 시각 앞까지를 시 칸의 라벨로 둔다. */}
        <label
          htmlFor={hourId}
          className={cn(
            "-my-2 -ml-3 flex-1 py-3 pl-3 text-muted-foreground",
            !disabled && "cursor-text",
          )}
        >
          <ClockIcon size={16} aria-hidden="true" />
        </label>
        {/* 칸마다 숫자 양옆에 여백이 있어, 그만큼 당겨 다른 입력칸의 글 끝과 맞춘다. */}
        <div className="-mr-1.5 flex items-center">
          <TimeInput
            id={hourId}
            ref={hourRef}
            value={hour}
            disabled={disabled}
            onRightFocus={() => minuteRef.current?.focus()}
            onLeftFocus={() =>
              (showSeconds ? secondRef : minuteRef).current?.focus()
            }
            setValue={(digits) => setTime(digits, "hours")}
            stepTime={(step) => stepTime(step, "hours")}
            max={23}
            aria-label="시"
            {...errorProps}
          />
          <span>:</span>
          <TimeInput
            id={`${baseId}-minutes`}
            ref={minuteRef}
            value={minute}
            disabled={disabled}
            setValue={(digits) => setTime(digits, "minutes")}
            stepTime={(step) => stepTime(step, "minutes")}
            onRightFocus={() =>
              (showSeconds ? secondRef : hourRef).current?.focus()
            }
            onLeftFocus={() => hourRef.current?.focus()}
            onFilled={showSeconds ? undefined : onComplete}
            max={59}
            aria-label="분"
            {...errorProps}
          />
          {showSeconds && (
            <>
              <span>:</span>
              <TimeInput
                id={`${baseId}-seconds`}
                ref={secondRef}
                value={second}
                disabled={disabled}
                setValue={(digits) => setTime(digits, "seconds")}
                stepTime={(step) => stepTime(step, "seconds")}
                onRightFocus={() => hourRef.current?.focus()}
                onLeftFocus={() => minuteRef.current?.focus()}
                onFilled={onComplete}
                max={59}
                aria-label="초"
                {...errorProps}
              />
            </>
          )}
        </div>
      </div>
      {error && <ErrorMessage id={errorId}>{error}</ErrorMessage>}
    </div>
  );
}

export default InputTimepicker;
