import { format } from "date-fns";
import { type ChangeEvent, useEffect, useRef, useState } from "react";
import type { OnSelectHandler } from "react-day-picker";

import { countDigits, extractDigits, formatDigitInput } from "@/shared/lib";

import {
  type DateBounds,
  INPUT_DATEPICKER_CONSTRAINTS,
  INPUT_DATEPICKER_ERROR_MESSAGES,
  INPUT_DATEPICKER_FORMAT,
  formatDateDigits,
  parseAndValidateDate,
  validatePartialDate,
} from "../lib";

interface UseInputDatepickerProps {
  value: Date | undefined;
  onChange: (date: Date | undefined) => void;
  bounds: DateBounds;
  externalError?: boolean;
  /** 덜 찬 칸을 채워 올바른 날짜가 됐을 때 부른다 */
  onComplete?: () => void;
}

interface UseInputDatepickerReturn {
  dateStr: string;
  error: string | null;
  hasError: boolean;
  handleInputChange: (e: ChangeEvent<HTMLInputElement>) => void;
  /** 입력칸이 포커스를 잃었을 때. 쓰다 만 날짜를 에러로 알린다 */
  handleInputBlur: () => void;
  handleCalendarSelect: OnSelectHandler<Date | undefined>;
  handleClearDate: () => void;
}

export const useInputDatepicker = ({
  value,
  onChange,
  bounds,
  externalError,
  onComplete,
}: UseInputDatepickerProps): UseInputDatepickerReturn => {
  const [dateStr, setDateStr] = useState<string>(() =>
    value ? format(value, INPUT_DATEPICKER_FORMAT.DISPLAY) : "",
  );
  const [internalError, setInternalError] = useState<string | null>(null);

  const hasError = Boolean(internalError || externalError);

  /**
   * 우리가 올려보낸 값이 그대로 되돌아온 것인지 구분하는 기준.
   *
   * 입력 도중에는 "2025-0"처럼 날짜가 되지 못하는 문자열을 들고 있어야 하는데,
   * 그 시점의 value는 undefined다. 이걸 외부 초기화와 구분하지 못하면
   * 타이핑하는 족족 입력칸이 지워진다.
   */
  const emittedRef = useRef<Date | undefined>(value);

  const notifyChange = (day: Date | undefined) => {
    emittedRef.current = day;
    onChange(day);
  };

  // 폼 reset처럼 밖에서 값이 바뀐 경우에만 입력칸을 값에 맞춘다
  useEffect(() => {
    if (value === emittedRef.current) return;

    emittedRef.current = value;
    setDateStr(value ? format(value, INPUT_DATEPICKER_FORMAT.DISPLAY) : "");
    setInternalError(null);
  }, [value]);

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const { value: formatted, caret } = formatDigitInput({
      rawValue: input.value,
      caret: input.selectionStart ?? input.value.length,
      inputType: (e.nativeEvent as InputEvent).inputType,
      format: formatDateDigits,
    });
    const digits = extractDigits(formatted);
    const wasFull =
      countDigits(dateStr) === INPUT_DATEPICKER_CONSTRAINTS.MAX_DIGITS;

    /**
     * DOM에 직접 쓰는 이유: 포맷 결과가 이전 state와 같으면 React는 리렌더 없이
     * 입력칸 값만 되돌리는데, 그때도 커서가 끝으로 간다. 여기서 먼저 맞춰 두면
     * React가 쓸 값과 DOM이 이미 같아 커서를 건드리지 않는다.
     */
    input.value = formatted;
    input.setSelectionRange(caret, caret);

    setDateStr(formatted);

    let newDate: Date | null = null;
    let newError: string | null = null;

    const partialError = validatePartialDate(digits, bounds);

    if (partialError) {
      newError = partialError;
    } else if (digits.length === INPUT_DATEPICKER_CONSTRAINTS.MAX_DIGITS) {
      const { date, error: fullError } = parseAndValidateDate(digits, bounds);

      if (fullError) {
        newError = fullError;
      } else {
        newDate = date;
      }
    }

    setInternalError(newError);

    if (newDate) {
      if (!value || newDate.getTime() !== value.getTime()) {
        notifyChange(newDate);
      }
      // 이미 꽉 찬 칸을 고칠 때는 알리지 않는다. 고치던 사람이 칸 밖으로 튕겨 나간다
      if (!wasFull) onComplete?.();
    } else if (value) {
      // 날짜가 완성되지 않은 동안에는 값을 비워 둔다
      notifyChange(undefined);
    }
  };

  const handleInputBlur = () => {
    // 이미 다른 에러가 떠 있으면 그 메시지가 더 구체적이다
    if (internalError) return;

    const digitCount = countDigits(dateStr);
    if (
      digitCount > 0 &&
      digitCount < INPUT_DATEPICKER_CONSTRAINTS.MAX_DIGITS
    ) {
      setInternalError(INPUT_DATEPICKER_ERROR_MESSAGES.INCOMPLETE);
    }
  };

  const handleCalendarSelect: OnSelectHandler<Date | undefined> = (day) => {
    notifyChange(day);
    setInternalError(null);
    setDateStr(day ? format(day, INPUT_DATEPICKER_FORMAT.DISPLAY) : "");
  };

  const handleClearDate = () => {
    notifyChange(undefined);
    setDateStr("");
    setInternalError(null);
  };

  return {
    dateStr,
    error: internalError,
    hasError,
    handleInputChange,
    handleInputBlur,
    handleCalendarSelect,
    handleClearDate,
  };
};
