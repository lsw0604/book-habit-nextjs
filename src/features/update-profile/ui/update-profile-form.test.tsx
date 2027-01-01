import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Gender, Provider, type User } from "@/entities/user";
import { APIError, apiClient } from "@/shared/api";
import { Dialog, DialogContent, DialogTitle } from "@/shared/ui";
import { renderWithClient } from "@test/render-hook-with-client";

import { UpdateProfileForm } from "./update-profile-form";

const USER: User = {
  id: 7,
  email: "reader@example.com",
  name: "홍길동",
  birthday: new Date("1995-05-01T00:00:00.000Z"),
  profile: "",
  gender: Gender.MALE,
  provider: Provider.LOCAL,
};

const EMPTY_USER: User = { ...USER, birthday: null, gender: Gender.UNKNOWN };

const renderForm = (user = USER) => {
  const onSaved = vi.fn();
  renderWithClient(<UpdateProfileForm user={user} onSaved={onSaved} />);
  return onSaved;
};

const spyPatch = () => vi.spyOn(apiClient, "patch").mockResolvedValue({});

const nameInput = () => screen.getByLabelText<HTMLInputElement>("이름");
const birthdayInput = () =>
  screen.getByLabelText<HTMLInputElement>(/^생년월일/);
const radio = (name: string) => screen.getByRole("radio", { name });

const enter = (input: HTMLInputElement, value: string) =>
  fireEvent.change(input, { target: { value } });

const submit = () =>
  fireEvent.click(screen.getByRole("button", { name: "저장" }));

describe("UpdateProfileForm", () => {
  it("지금 프로필을 채워 보인다", () => {
    renderForm();

    expect(nameInput().value).toBe("홍길동");
    expect(birthdayInput().value).toBe("1995-05-01");
    expect(radio("남성").getAttribute("aria-checked")).toBe("true");
  });

  it("성별을 고른 적이 없으면 아무것도 고르지 않은 채로 둔다", () => {
    renderForm(EMPTY_USER);

    expect(radio("남성").getAttribute("aria-checked")).toBe("false");
    expect(radio("여성").getAttribute("aria-checked")).toBe("false");
  });

  it("바꾸지 않고 저장하면 요청 없이 끝난다", async () => {
    const patch = spyPatch();
    const onSaved = renderForm();

    submit();

    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1));
    expect(patch).not.toHaveBeenCalled();
  });

  it("바꾼 칸만 보낸다", async () => {
    const patch = spyPatch();
    const onSaved = renderForm(EMPTY_USER);

    enter(birthdayInput(), "19950501");
    fireEvent.click(radio("여성"));
    submit();

    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1));
    expect(patch).toHaveBeenCalledWith("/api/user/7", {
      birthday: "1995-05-01",
      gender: "FEMALE",
    });
  });

  it("저장한 뒤 이어서 고치면 저장한 값과 견준다", async () => {
    const patch = spyPatch();
    const onSaved = renderForm();

    enter(nameInput(), "김철수");
    submit();
    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1));

    enter(nameInput(), "홍길동");
    submit();
    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(2));

    expect(patch.mock.calls.map(([, payload]) => payload)).toEqual([
      { name: "김철수" },
      { name: "홍길동" },
    ]);
  });

  it("있던 생년월일을 지우면 요청하기 전에 막는다", async () => {
    const patch = spyPatch();
    renderForm();

    fireEvent.click(screen.getByRole("button", { name: "날짜 지우기" }));
    submit();

    expect(
      await screen.findByText(
        "생년월일은 지울 수 없어요. 다른 날짜를 골라주세요.",
      ),
    ).toBeTruthy();
    expect(patch).not.toHaveBeenCalled();
  });

  // 덜 친 날짜는 폼에 빈 값으로 들어온다. 그대로 저장하면 저장했다고 하면서 친 값이 사라진다.
  it("비어 있던 생년월일을 쓰다 말면 저장하지 않고 알린다", async () => {
    const patch = spyPatch();
    const onSaved = renderForm(EMPTY_USER);

    birthdayInput().focus();
    enter(birthdayInput(), "1995");
    fireEvent.submit(birthdayInput().closest("form")!);

    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(document.activeElement).toBe(birthdayInput());
    expect(patch).not.toHaveBeenCalled();
    expect(onSaved).not.toHaveBeenCalled();
  });

  it("실패하면 안내를 보여주고 입력값을 남기며 다시 저장할 수 있다", async () => {
    const error = APIError.network();
    const patch = vi
      .spyOn(apiClient, "patch")
      .mockRejectedValueOnce(error)
      .mockResolvedValueOnce({});
    const onSaved = renderForm();

    enter(nameInput(), "김철수");
    submit();

    expect((await screen.findByRole("alert")).textContent).toBe(
      error.userMessage,
    );
    expect(nameInput().value).toBe("김철수");
    expect(onSaved).not.toHaveBeenCalled();

    submit();

    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1));
    expect(patch).toHaveBeenCalledTimes(2);
  });

  it("저장을 연달아 눌러도 요청은 한 번이다", async () => {
    const patch = vi
      .spyOn(apiClient, "patch")
      .mockReturnValue(new Promise(() => {}));
    renderForm();
    enter(nameInput(), "김철수");

    act(() => {
      const button = screen.getByRole("button", { name: "저장" });
      button.click();
      button.click();
    });

    const pending = await screen.findByRole<HTMLButtonElement>("button", {
      name: "저장 중…",
    });
    // 두 번째 제출의 비동기 검증까지 끝나기를 기다린다.
    await act(() => new Promise((resolve) => setTimeout(resolve, 20)));
    expect(pending.disabled).toBe(true);
    expect(patch).toHaveBeenCalledTimes(1);
  });

  it("저장하는 동안에는 담고 있는 창이 Escape로 닫히지 않는다", async () => {
    vi.spyOn(apiClient, "patch").mockReturnValue(new Promise(() => {}));
    const onOpenChange = vi.fn();
    renderWithClient(
      <Dialog open onOpenChange={onOpenChange}>
        <DialogContent>
          <DialogTitle>프로필</DialogTitle>
          <UpdateProfileForm user={USER} onSaved={vi.fn()} />
        </DialogContent>
      </Dialog>,
    );
    enter(nameInput(), "김철수");
    submit();
    await screen.findByRole("button", { name: "저장 중…" });

    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });

    expect(onOpenChange).not.toHaveBeenCalled();
  });
});
