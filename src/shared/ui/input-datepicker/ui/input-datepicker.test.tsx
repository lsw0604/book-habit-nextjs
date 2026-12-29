import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import InputDatepicker from "./index";

const TODAY = new Date(2026, 11, 29);

function Controlled({
  initialValue,
  onComplete,
}: {
  initialValue?: Date;
  onComplete: () => void;
}) {
  const [value, setValue] = useState<Date | undefined>(initialValue);

  return (
    <>
      <InputDatepicker
        label="날짜"
        value={value}
        onChange={setValue}
        toDate={TODAY}
        onComplete={onComplete}
      />
      <input aria-label="다음 칸" />
    </>
  );
}

const renderPicker = (initialValue?: Date) => {
  const onComplete = vi.fn();
  render(<Controlled initialValue={initialValue} onComplete={onComplete} />);
  return onComplete;
};

const dateInput = () => screen.getByLabelText<HTMLInputElement>("날짜");

const type = (value: string) =>
  fireEvent.change(dateInput(), { target: { value } });

const setNativeValue = Object.getOwnPropertyDescriptor(
  HTMLInputElement.prototype,
  "value",
)!.set!;

/**
 * 커서가 중간에 있는 입력을 흉내 낸다. `fireEvent.change`는 값을 넣으면서 커서를 끝으로 보낸다.
 * React가 값 변화를 알아채도록 prototype의 setter로 쓴다.
 */
const editAt = (raw: string, caret: number) => {
  const input = dateInput();
  setNativeValue.call(input, raw);
  input.setSelectionRange(caret, caret);
  fireEvent.change(input);
};

describe("InputDatepicker onComplete", () => {
  it("빈 칸에 올바른 8자리를 치면 onComplete를 부른다", () => {
    const onComplete = renderPicker();

    type("20261225");

    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it.each(["2026122", "20261230", "20260231"])(
    "%s처럼 덜 찼거나 미래·없는 날짜면 부르지 않는다",
    (value) => {
      const onComplete = renderPicker();

      type(value);

      expect(onComplete).not.toHaveBeenCalled();
    },
  );

  it("꽉 찬 칸을 제자리에서 고치면 부르지 않는다", () => {
    const onComplete = renderPicker(new Date(2026, 0, 3));

    type("20260104");

    expect(onComplete).not.toHaveBeenCalled();
  });

  it("꽉 찬 칸의 가운데를 지우고 다시 쳐도 부르지 않는다", () => {
    const onComplete = renderPicker(new Date(2026, 11, 29));

    // "2026-12-29"에서 월의 2를 지우고 1을 친다
    editAt("2026-1-29", 6);
    const { value, selectionStart } = dateInput();
    const caret = selectionStart ?? value.length;
    editAt(`${value.slice(0, caret)}1${value.slice(caret)}`, caret + 1);

    expect(dateInput().value).toBe("2026-11-29");
    expect(onComplete).not.toHaveBeenCalled();
  });

  it("onComplete에서 바로 다른 칸에 포커스해도 끝까지 입력하라는 오류가 없다", () => {
    const onComplete = vi.fn(() => screen.getByLabelText("다음 칸").focus());
    render(<Controlled onComplete={onComplete} />);
    dateInput().focus();

    type("2026122");
    type("20261225");

    expect(document.activeElement).toBe(screen.getByLabelText("다음 칸"));
    expect(dateInput().getAttribute("aria-invalid")).toBe("false");
  });

  it("꽉 찬 칸을 지우고 같은 날짜를 다시 치면 부른다", () => {
    const onComplete = renderPicker(new Date(2026, 0, 3));

    type("2026010");
    type("20260103");

    expect(onComplete).toHaveBeenCalledTimes(1);
  });
});
