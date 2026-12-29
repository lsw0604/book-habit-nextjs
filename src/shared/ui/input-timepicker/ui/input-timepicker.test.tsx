import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import InputTimepicker from "./index";

function Controlled({ onComplete }: { onComplete?: () => void }) {
  const [value, setValue] = useState<Date | undefined>();

  return (
    <InputTimepicker
      label="시작 시각"
      value={value}
      onChange={setValue}
      onComplete={onComplete}
    />
  );
}

const hourInput = () => screen.getByLabelText<HTMLInputElement>("시작 시각");
const minuteInput = () => screen.getByLabelText<HTMLInputElement>("분");

const press = (input: HTMLInputElement, ...keys: string[]) => {
  for (const key of keys) fireEvent.keyDown(input, { key });
};

const typeTime = (hour: string, minute: string) => {
  fireEvent.focus(hourInput());
  press(hourInput(), ...hour);
  press(minuteInput(), ...minute);
};

describe("InputTimepicker onComplete", () => {
  it("분까지 다 치면 onComplete를 한 번 부른다", () => {
    const onComplete = vi.fn();
    render(<Controlled onComplete={onComplete} />);

    typeTime("21", "30");

    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it("시만 다 치면 부르지 않고 분 칸으로 간다", () => {
    const onComplete = vi.fn();
    render(<Controlled onComplete={onComplete} />);

    fireEvent.focus(hourInput());
    press(hourInput(), "2", "1");

    expect(onComplete).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(minuteInput());
  });

  it("분 칸에서 지우거나 오른쪽 화살표를 눌러도 부르지 않는다", () => {
    const onComplete = vi.fn();
    render(<Controlled onComplete={onComplete} />);

    minuteInput().focus();
    press(minuteInput(), "3", "Backspace", "ArrowRight");

    expect(onComplete).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(hourInput());
  });

  it("onComplete가 없으면 분을 다 친 뒤 예전처럼 시 칸으로 돌아간다", () => {
    render(<Controlled />);

    typeTime("21", "30");

    expect(document.activeElement).toBe(hourInput());
  });
});
