import {
  INPUT_DATEPICKER_CONSTRAINTS,
  INPUT_DATEPICKER_SEGMENT_END,
} from "./constants";

const { YEAR, MONTH } = INPUT_DATEPICKER_SEGMENT_END;

/**
 * 구분자는 **뒤에 숫자가 있을 때만** 넣는다.
 * 끝에 붙이면("2025-") 그 구분자를 지워도 곧바로 다시 붙어 백스페이스가 막힌다.
 */
export const addSeparatorsToDateString = (digits: string): string => {
  if (digits.length <= YEAR) return digits;
  if (digits.length <= MONTH) {
    return `${digits.slice(0, YEAR)}-${digits.slice(YEAR)}`;
  }
  return `${digits.slice(0, YEAR)}-${digits.slice(YEAR, MONTH)}-${digits.slice(MONTH)}`;
};

/** `formatDigitInput`에 넘기는 포매터. 8자리를 넘는 숫자는 잘라낸다 */
export const formatDateDigits = (digits: string): string =>
  addSeparatorsToDateString(
    digits.slice(0, INPUT_DATEPICKER_CONSTRAINTS.MAX_DIGITS),
  );
