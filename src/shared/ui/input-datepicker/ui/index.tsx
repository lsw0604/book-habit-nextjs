"use client";

import { ko } from "date-fns/locale";
import { AlertCircleIcon, CalendarIcon, XIcon } from "lucide-react";
import { type Ref, useId } from "react";

import { Button, buttonVariants } from "@/shared/ui/button";
import { Calendar } from "@/shared/ui/calendar";
import { FieldError as ErrorMessage } from "@/shared/ui/field";
import { inputShellClassName } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/ui/popover";
import { cn } from "@/shared/lib";

import { useInputDatepicker } from "../hooks";
import { INPUT_DATEPICKER_CONSTRAINTS, type DateBounds } from "../lib";

interface InputDatepickerProps {
  value: Date | undefined;
  /** react-day-picker의 4인자 핸들러 대신 값만 받는다 — RHF의 onChange와 그대로 맞물린다 */
  onChange: (date: Date | undefined) => void;
  id?: string;
  className?: string;
  label?: string;
  /** 에러 메시지. 존재하면 aria-invalid가 켜지고 메시지가 렌더링된다. */
  error?: string;
  disabled?: boolean;
  /** 선택 가능한 첫 날. 캘린더와 텍스트 입력 검증에 함께 쓰인다 */
  fromDate?: Date;
  /** 선택 가능한 마지막 날 */
  toDate?: Date;
  /**
   * 덜 찬 칸의 마지막 자리를 쳐서 올바른 날짜가 되면 부른다. 다음 칸으로 옮기는 일은 호출부가 한다.
   * 달력에서 고른 경우에는 부르지 않는다.
   */
  onComplete?: () => void;
  /** 폼 라이브러리가 포커스를 옮길 수 있도록 텍스트 입력에 연결한다 */
  ref?: Ref<HTMLInputElement>;
}

const DEFAULT_FROM_DATE = new Date(INPUT_DATEPICKER_CONSTRAINTS.MIN_YEAR, 0, 1);
const DEFAULT_TO_DATE = new Date(INPUT_DATEPICKER_CONSTRAINTS.MAX_YEAR, 11, 31);

function InputDatepicker({
  id,
  label,
  value,
  onChange,
  disabled,
  className,
  error,
  fromDate = DEFAULT_FROM_DATE,
  toDate = DEFAULT_TO_DATE,
  onComplete,
  ref,
}: InputDatepickerProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;

  const bounds: DateBounds = { fromDate, toDate };

  const {
    error: internalError,
    dateStr,
    hasError,
    handleClearDate,
    handleInputChange,
    handleInputBlur,
    handleCalendarSelect,
  } = useInputDatepicker({
    onChange,
    value,
    bounds,
    externalError: !!error,
    onComplete,
  });

  const finalErrorMessage = internalError || error;
  const showErrorMessage = hasError && !!finalErrorMessage;

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {label && <Label htmlFor={inputId}>{label}</Label>}
      <div
        data-slot="input-datepicker"
        className={cn(inputShellClassName, "gap-1")}
      >
        <Popover>
          <PopoverTrigger
            disabled={disabled}
            aria-label="달력 열기"
            className={cn(
              buttonVariants({ variant: "ghost", size: "icon-sm" }),
              "-my-1.5 -ml-2 shrink-0",
            )}
          >
            <CalendarIcon size={16} className="text-muted-foreground" />
          </PopoverTrigger>
          <PopoverContent align="start" className="w-auto p-2">
            <Calendar
              locale={ko}
              mode="single"
              autoFocus
              selected={value}
              defaultMonth={value}
              onSelect={handleCalendarSelect}
              startMonth={bounds.fromDate}
              endMonth={bounds.toDate}
              disabled={[{ before: bounds.fromDate }, { after: bounds.toDate }]}
            />
          </PopoverContent>
        </Popover>
        <input
          ref={ref}
          id={inputId}
          disabled={disabled}
          placeholder="YYYY-MM-DD"
          className="w-full min-w-0 bg-transparent outline-none placeholder:text-placeholder disabled:cursor-not-allowed"
          value={dateStr}
          onChange={handleInputChange}
          onBlur={(e) => {
            // 같은 필드 안의 달력·지우기 버튼으로 옮겨 간 것은 "떠난 것"이 아니다
            const shell = e.currentTarget.closest(
              '[data-slot="input-datepicker"]',
            );
            if (shell?.contains(e.relatedTarget)) return;

            handleInputBlur(e.currentTarget.value);
          }}
          inputMode="numeric"
          autoComplete="off"
          aria-invalid={hasError}
          aria-describedby={showErrorMessage ? errorId : undefined}
        />
        {hasError ? (
          <AlertCircleIcon
            size={16}
            className="shrink-0 text-destructive-text"
          />
        ) : (
          value && (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              disabled={disabled}
              aria-label="날짜 지우기"
              className="-my-1.5 -mr-2 shrink-0"
              onClick={handleClearDate}
            >
              <XIcon size={16} />
            </Button>
          )
        )}
      </div>
      {showErrorMessage && (
        <ErrorMessage id={errorId}>{finalErrorMessage}</ErrorMessage>
      )}
    </div>
  );
}

export default InputDatepicker;
