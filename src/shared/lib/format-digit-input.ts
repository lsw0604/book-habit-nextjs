/**
 * 숫자만 받는 입력을 "치는 동안" 포맷할 때 쓰는 순수 함수 모음.
 * (예: 20250115 → 2025-01-15)
 *
 * DOM을 모르는 문자열 계산만 담는다. 실제 입력칸에 반영하는 쪽은
 * `shared/ui/input`의 `InputBase`와 `InputDatepicker`다.
 */

export const extractDigits = (input: string, maxLength?: number): string =>
  input.replace(/[^0-9]/g, "").slice(0, maxLength);

export const countDigits = (input: string): number =>
  input.replace(/[^0-9]/g, "").length;

/**
 * 포맷된 문자열에서 앞에서부터 숫자 `digitCount`개를 지난 바로 뒤의 위치.
 * 구분자는 세지 않으므로 구분자가 새로 끼어들어도 위치가 밀리지 않는다.
 */
export const getCaretAfterDigits = (
  formatted: string,
  digitCount: number,
): number => {
  if (digitCount <= 0) return 0;

  let seen = 0;
  for (let i = 0; i < formatted.length; i += 1) {
    if (formatted[i] >= "0" && formatted[i] <= "9") {
      seen += 1;
      if (seen === digitCount) return i + 1;
    }
  }
  return formatted.length;
};

interface FormatDigitInputParams {
  /** 브라우저가 방금 입력칸에 써 넣은 값 (아직 포맷 전) */
  rawValue: string;
  /** 그 시점의 커서 위치 (`selectionStart`) */
  caret: number;
  /** `InputEvent.inputType`. 구분자 위에서 지웠는지 판단하는 데 쓴다 */
  inputType?: string;
  /**
   * 숫자만 이어 붙인 문자열을 받아 표시용 문자열을 돌려준다.
   * - 자릿수 제한도 여기서 한다(넘치는 숫자는 잘라낸다).
   * - 구분자는 **뒤에 숫자가 있을 때만** 넣는다. 끝에 붙이면("2025-")
   *   그 구분자를 지워도 곧바로 다시 붙어 백스페이스가 막힌다.
   */
  format: (digits: string) => string;
}

interface FormatDigitInputResult {
  value: string;
  /** 포맷 후에도 사용자가 보던 자리를 가리키는 커서 위치 */
  caret: number;
}

/**
 * 입력 한 번을 포맷하고, 커서가 있어야 할 자리를 함께 계산한다.
 *
 * 값을 포맷해 갈아끼우면 브라우저는 커서를 맨 끝으로 보낸다. 그래서
 * "커서 앞에 숫자가 몇 개였는지"를 기준으로 같은 자리를 되찾는다.
 */
export const formatDigitInput = ({
  rawValue,
  caret,
  inputType,
  format,
}: FormatDigitInputParams): FormatDigitInputResult => {
  let digits = extractDigits(rawValue);
  let digitsBeforeCaret = countDigits(rawValue.slice(0, caret));

  /**
   * 구분자만 지워진 경우: 숫자는 그대로인데 포맷 결과보다 한 글자가 짧다.
   * 그대로 두면 포맷이 구분자를 되살려 "아무 일도 안 일어난" 것이 되므로,
   * 지우려던 방향의 이웃 숫자를 대신 지운다.
   */
  const separatorOnlyDeleted =
    inputType?.startsWith("deleteContent") === true &&
    format(digits).length === rawValue.length + 1;

  if (separatorOnlyDeleted) {
    if (inputType === "deleteContentBackward" && digitsBeforeCaret > 0) {
      digits =
        digits.slice(0, digitsBeforeCaret - 1) +
        digits.slice(digitsBeforeCaret);
      digitsBeforeCaret -= 1;
    } else if (inputType === "deleteContentForward") {
      digits =
        digits.slice(0, digitsBeforeCaret) +
        digits.slice(digitsBeforeCaret + 1);
    }
  }

  const value = format(digits);

  return { value, caret: getCaretAfterDigits(value, digitsBeforeCaret) };
};
