import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { APIError, apiClient } from "@/shared/api";
import { renderWithClient } from "@test/render-hook-with-client";

import { CreateReadingGoalForm } from "./create-reading-goal-form";

const renderForm = () => {
  const onSaved = vi.fn();
  renderWithClient(<CreateReadingGoalForm onSaved={onSaved} />);
  return onSaved;
};

const targetInput = () => screen.getByRole<HTMLInputElement>("textbox");

const enterTarget = (value: string) =>
  fireEvent.change(targetInput(), { target: { value } });

const submitButton = () => screen.getByRole("button", { name: "목표 만들기" });

const chooseMetric = async (label: string) => {
  fireEvent.click(screen.getByRole("combobox", { name: "지표" }));
  const option = await screen.findByRole("option", { name: label });
  // 목록은 포인터가 올라간 항목만 클릭으로 받는다.
  fireEvent.pointerMove(option);
  fireEvent.mouseMove(option);
  fireEvent.click(option);
};

describe("CreateReadingGoalForm", () => {
  it("독서 시간으로 10을 입력하면 600을 보내고 성공을 한 번 알린다", async () => {
    const post = vi.spyOn(apiClient, "post").mockResolvedValue({});
    const onSaved = renderForm();

    await chooseMetric("독서 시간");
    // 보이는 라벨에는 단위가 없으므로, 칸의 이름으로 단위를 알린다.
    expect(
      await screen.findByRole("textbox", { name: "목표 (시간)" }),
    ).toBeTruthy();
    expect(screen.getByText("목표")).toBeTruthy();
    expect(screen.getByText("시간")).toBeTruthy();
    enterTarget("10");
    fireEvent.click(submitButton());

    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1));
    expect(post).toHaveBeenCalledWith("/api/reading-goal", {
      year: new Date().getFullYear(),
      metric: "MINUTES",
      targetValue: 600,
    });
  });

  it("성공하면 다음 목표를 만들 수 있게 입력값을 비운다", async () => {
    vi.spyOn(apiClient, "post").mockResolvedValue({});
    const onSaved = renderForm();

    enterTarget("20");
    fireEvent.click(submitButton());

    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1));
    expect(targetInput().value).toBe("");
  });

  it.each([
    ["", "목표 값을 입력해주세요."],
    ["0", "1 이상이어야 해요."],
    ["1.5", "숫자만 입력해주세요."],
    ["-3", "숫자만 입력해주세요."],
  ])("'%s'은 요청하기 전에 막는다", async (value, message) => {
    const post = vi.spyOn(apiClient, "post").mockResolvedValue({});
    renderForm();

    enterTarget(value);
    fireEvent.click(submitButton());

    expect(await screen.findByText(message)).toBeTruthy();
    expect(post).not.toHaveBeenCalled();
  });

  it("이미 있는 목표면 안내를 보여주고 입력값을 남긴다", async () => {
    vi.spyOn(apiClient, "post").mockRejectedValue(
      new APIError("이미 등록된 독서 목표입니다.", "server", 409),
    );
    const onSaved = renderForm();

    enterTarget("20");
    fireEvent.click(submitButton());

    expect(await screen.findByText("이미 등록한 목표예요.")).toBeTruthy();
    expect(targetInput().value).toBe("20");
    expect(onSaved).not.toHaveBeenCalled();
  });

  it("다른 서버 오류는 원문을 보여주지 않는다", async () => {
    vi.spyOn(apiClient, "post").mockRejectedValue(
      new APIError("year must not be less than 2000", "server", 400),
    );
    renderForm();

    enterTarget("20");
    fireEvent.click(submitButton());

    expect(await screen.findByText("잠시 후 다시 시도해 주세요.")).toBeTruthy();
    expect(screen.queryByText(/must not be/)).toBeNull();
  });

  // 걸러진 두 번째 제출이 폼을 비우면, 첫 요청이 실패했을 때 입력값이 사라져 있다.
  it("연달아 눌러도 요청은 한 번이고 저장 중에 입력값이 남는다", async () => {
    const post = vi
      .spyOn(apiClient, "post")
      .mockReturnValue(new Promise(() => {}));
    renderForm();
    enterTarget("20");

    act(() => {
      const button = submitButton();
      button.click();
      button.click();
    });

    const pending = await screen.findByRole<HTMLButtonElement>("button", {
      name: "저장 중…",
    });
    // 두 번째 제출의 비동기 검증까지 끝나기를 기다린다.
    await act(() => new Promise((resolve) => setTimeout(resolve, 20)));
    expect(pending.disabled).toBe(true);
    expect(post).toHaveBeenCalledTimes(1);
    expect(targetInput().value).toBe("20");
  });
});
