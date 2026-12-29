import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it } from "vitest";

import { FormInput } from "./form-input";
import { PasswordInput } from "./password-input";

it("오류가 있으면 칸과 문구를 잇고, 자리는 그대로 넘긴다", () => {
  const { rerender } = render(
    <FormInput id="email" label="이메일" leftSlot={<span>아이콘</span>} />,
  );
  const field = screen.getByLabelText("이메일");
  expect(field.getAttribute("aria-invalid")).toBe("false");
  expect(screen.getByText("아이콘")).toBeTruthy();

  rerender(<FormInput id="email" label="이메일" error="다시 입력해주세요." />);

  expect(field.getAttribute("aria-invalid")).toBe("true");
  const described = document.getElementById(
    field.getAttribute("aria-describedby") ?? "",
  );
  expect(described?.textContent).toBe("다시 입력해주세요.");
});

it("비밀번호를 보였다 숨길 수 있고, 비활성이면 버튼도 막힌다", () => {
  const { rerender } = render(<PasswordInput id="password" label="비밀번호" />);
  const field = screen.getByLabelText<HTMLInputElement>("비밀번호");
  expect(field.type).toBe("password");

  fireEvent.click(screen.getByRole("button", { name: "비밀번호 표시" }));
  expect(field.type).toBe("text");
  fireEvent.click(screen.getByRole("button", { name: "비밀번호 숨기기" }));
  expect(field.type).toBe("password");

  rerender(<PasswordInput id="password" label="비밀번호" disabled />);
  expect(screen.getByRole<HTMLButtonElement>("button").disabled).toBe(true);
});
