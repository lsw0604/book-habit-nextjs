import { fireEvent, render, screen } from "@testing-library/react";
import { XIcon } from "lucide-react";
import { useState } from "react";
import { createPortal } from "react-dom";
import { expect, it, vi } from "vitest";

import { Input } from "./input";
import { InputIconButton } from "./input-icon-button";

const field = () => screen.getByRole<HTMLInputElement>("textbox");

it("양쪽 자리를 함께 쓸 수 있고, 안쪽 버튼은 제 일을 한다", () => {
  const onClear = vi.fn();
  render(
    <Input
      aria-label="검색어"
      defaultValue="데미안"
      leftSlot={<span>아이콘</span>}
      rightSlot={
        <InputIconButton icon={XIcon} label="지우기" onClick={onClear} />
      }
    />,
  );

  const clear = screen.getByRole("button", { name: "지우기" });
  fireEvent.pointerDown(clear);
  expect(document.activeElement).not.toBe(field());

  fireEvent.click(clear);
  expect(onClear).toHaveBeenCalledOnce();
});

it("장식 아이콘을 눌러도 글을 쓸 수 있다", () => {
  render(<Input aria-label="검색어" leftSlot={<span>아이콘</span>} />);

  fireEvent.pointerDown(screen.getByText("아이콘"));

  expect(document.activeElement).toBe(field());
});

it("자리에서 띄운 창을 누를 때는 포커스를 가져오지 않는다", () => {
  render(
    <Input
      aria-label="날짜"
      leftSlot={createPortal(<p>달력</p>, document.body)}
    />,
  );

  fireEvent.pointerDown(screen.getByText("달력"));

  expect(document.activeElement).not.toBe(field());
});

it("비활성이면 아이콘을 눌러도 포커스하지 않는다", () => {
  render(<Input aria-label="검색어" disabled leftSlot={<span>아이콘</span>} />);

  fireEvent.pointerDown(screen.getByText("아이콘"));

  expect(document.activeElement).not.toBe(field());
});

it("format을 주면 모양이 잡힌 값을 넘긴다", () => {
  const formatPhone = (digits: string) =>
    digits.length > 3 ? `${digits.slice(0, 3)}-${digits.slice(3)}` : digits;
  function Phone() {
    const [value, setValue] = useState("");
    return (
      <Input
        aria-label="전화번호"
        format={formatPhone}
        value={value}
        onChange={(event) => setValue(event.target.value)}
      />
    );
  }
  render(<Phone />);

  fireEvent.change(field(), { target: { value: "0101234" } });

  expect(field().value).toBe("010-1234");
  expect(field().inputMode).toBe("numeric");
});
