import { fireEvent, screen, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { authClient } from "@/shared/api";
import { renderWithClient } from "@test/render-hook-with-client";

import { RegisterForm } from "./register-form";

// Vitest는 SVG를 컴포넌트가 아니라 주소로 읽는다.
vi.mock("@/shared/assets", () => ({
  MaleIcon: () => null,
  FemaleIcon: () => null,
}));

const fill = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

const fillAllButGender = () => {
  fill("이메일", "reader@example.com");
  fill("이름", "홍길동");
  fill("생년월일", "1995-05-01");
  fill("비밀번호", "reading1!");
  fill("비밀번호 확인", "reading1!");
};

const submit = () =>
  fireEvent.click(screen.getByRole("button", { name: "회원가입" }));

it("성별을 미리 골라 두지 않고, 고르지 않으면 가입을 막는다", async () => {
  const post = vi.spyOn(authClient, "post").mockResolvedValue({});
  renderWithClient(<RegisterForm />);

  expect(screen.queryByRole("radio", { checked: true })).toBeNull();

  fillAllButGender();
  submit();

  expect(await screen.findByText("성별을 골라주세요.")).toBeTruthy();
  expect(screen.getAllByRole("alert")).toHaveLength(1);
  expect(post).not.toHaveBeenCalled();
});

it("고른 성별로 가입한다", async () => {
  const post = vi.spyOn(authClient, "post").mockResolvedValue({});
  renderWithClient(<RegisterForm />);

  fillAllButGender();
  fireEvent.click(screen.getByRole("radio", { name: "여성" }));
  submit();

  await waitFor(() =>
    expect(post).toHaveBeenCalledWith("/api/auth/signup", {
      email: "reader@example.com",
      password: "reading1!",
      name: "홍길동",
      birthday: "1995-05-01",
      gender: "FEMALE",
    }),
  );
});
