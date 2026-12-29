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
    <InputDatepicker
      label="날짜"
      value={value}
      onChange={setValue}
      toDate={TODAY}
      onComplete={onComplete}
    />
  );
}

const renderPicker = (initialValue?: Date) => {
  const onComplete = vi.fn();
  render(<Controlled initialValue={initialValue} onComplete={onComplete} />);
  return onComplete;
};

const type = (value: string) =>
  fireEvent.change(screen.getByLabelText("날짜"), { target: { value } });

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

  it("꽉 찬 칸을 지우고 같은 날짜를 다시 치면 부른다", () => {
    const onComplete = renderPicker(new Date(2026, 0, 3));

    type("2026010");
    type("20260103");

    expect(onComplete).toHaveBeenCalledTimes(1);
  });
});
