import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { ReadingGoal, ReadingGoalMetric } from "@/entities/reading-goal";
import { APIError, apiClient } from "@/shared/api";
import { Dialog, DialogContent, DialogTitle } from "@/shared/ui";
import { renderWithClient } from "@test/render-hook-with-client";

import { UpdateReadingGoalForm } from "./update-reading-goal-form";

const renderForm = (metric: ReadingGoalMetric, targetValue: number) => {
  const onSaved = vi.fn();
  renderWithClient(
    <UpdateReadingGoalForm
      goal={{ id: 3, metric, targetValue } as ReadingGoal}
      onSaved={onSaved}
      onCancel={vi.fn()}
    />,
  );
  return onSaved;
};

const targetInput = () => screen.getByRole<HTMLInputElement>("textbox");

const enterTarget = (value: string) =>
  fireEvent.change(targetInput(), { target: { value } });

const submit = () =>
  fireEvent.click(screen.getByRole("button", { name: "저장" }));

describe("UpdateReadingGoalForm", () => {
  it("600분 목표를 열면 10이 보이고, 시간으로 고치면 분으로 보낸다", async () => {
    const patch = vi.spyOn(apiClient, "patch").mockResolvedValue({});
    const onSaved = renderForm("MINUTES", 600);

    expect(
      screen.getByRole<HTMLInputElement>("textbox", { name: "목표 (시간)" })
        .value,
    ).toBe("10");
    enterTarget("12");
    submit();

    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1));
    expect(patch).toHaveBeenCalledWith("/api/reading-goal/3", {
      targetValue: 720,
    });
  });

  it.each([
    ["BOOK_COUNT", "목표 (권)"],
    ["PAGE_COUNT", "목표 (쪽)"],
  ] as const)(
    "%s는 값을 바꾸지 않고 보여주고 보낸다",
    async (metric, label) => {
      const patch = vi.spyOn(apiClient, "patch").mockResolvedValue({});
      renderForm(metric, 600);

      expect(screen.getByLabelText<HTMLInputElement>(label).value).toBe("600");
      enterTarget("601");
      submit();

      await waitFor(() =>
        expect(patch).toHaveBeenCalledWith("/api/reading-goal/3", {
          targetValue: 601,
        }),
      );
    },
  );

  it("90분 목표를 그대로 저장하면 요청 없이 끝난다", async () => {
    const patch = vi.spyOn(apiClient, "patch").mockResolvedValue({});
    const onSaved = renderForm("MINUTES", 90);

    submit();

    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1));
    expect(patch).not.toHaveBeenCalled();
  });

  it.each([
    ["", "목표 값을 입력해주세요."],
    ["0", "1 이상이어야 해요."],
    ["1.5", "숫자만 입력해주세요."],
    ["-3", "숫자만 입력해주세요."],
  ])("'%s'은 요청하기 전에 막는다", async (value, message) => {
    const patch = vi.spyOn(apiClient, "patch").mockResolvedValue({});
    renderForm("BOOK_COUNT", 20);

    enterTarget(value);
    submit();

    expect(await screen.findByText(message)).toBeTruthy();
    expect(patch).not.toHaveBeenCalled();
  });

  it("실패하면 안내를 보여주고 입력값을 남기며 다시 저장할 수 있다", async () => {
    const patch = vi
      .spyOn(apiClient, "patch")
      .mockRejectedValueOnce(APIError.network())
      .mockResolvedValueOnce({});
    const onSaved = renderForm("BOOK_COUNT", 20);

    enterTarget("30");
    submit();

    expect(await screen.findByText(/서버에 연결할 수 없습니다/)).toBeTruthy();
    expect(targetInput().value).toBe("30");
    expect(onSaved).not.toHaveBeenCalled();

    submit();

    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1));
    expect(patch).toHaveBeenCalledTimes(2);
  });

  it("저장하는 동안에는 담고 있는 창이 Escape로 닫히지 않는다", async () => {
    vi.spyOn(apiClient, "patch").mockReturnValue(new Promise(() => {}));
    const onOpenChange = vi.fn();
    renderWithClient(
      <Dialog open onOpenChange={onOpenChange}>
        <DialogContent>
          <DialogTitle>목표 수정</DialogTitle>
          <UpdateReadingGoalForm
            goal={
              { id: 3, metric: "BOOK_COUNT", targetValue: 20 } as ReadingGoal
            }
            onSaved={vi.fn()}
            onCancel={vi.fn()}
          />
        </DialogContent>
      </Dialog>,
    );
    enterTarget("30");
    submit();
    await screen.findByRole("button", { name: "저장 중…" });

    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });

    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("저장을 연달아 눌러도 요청은 한 번이다", async () => {
    const patch = vi
      .spyOn(apiClient, "patch")
      .mockReturnValue(new Promise(() => {}));
    renderForm("BOOK_COUNT", 20);
    enterTarget("30");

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
});
