import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { ReadingLogSummary } from "@/entities/reading-log";
import { APIError, apiClient } from "@/shared/api";
import { renderWithClient } from "@test/render-hook-with-client";

import { SaveReadingLogForm } from "./save-reading-log-form";

const LOG: ReadingLogSummary = {
  id: 3,
  myBookId: 7,
  startPage: 10,
  endPage: 30,
  pagesRead: 20,
  date: new Date(2026, 0, 3),
  startTime: new Date(2026, 0, 3, 23, 30),
  endTime: new Date(2026, 0, 4, 0, 20),
  timeRangeLabel: "23:30 - 00:20",
  readingMinutes: 50,
  durationLabel: "50분",
  memo: "좋았다",
  title: "미움받을 용기",
  thumbnail: null,
};

const renderForm = (log?: ReadingLogSummary) => {
  const onSaved = vi.fn();

  renderWithClient(
    <SaveReadingLogForm
      myBook={{ id: 7, currentPage: 120, totalPage: 300 }}
      log={log}
      onSaved={onSaved}
      onCancel={vi.fn()}
    />,
  );

  return onSaved;
};

const submit = () =>
  fireEvent.click(screen.getByRole("button", { name: "저장" }));

const endPageInput = () =>
  screen.getByRole<HTMLInputElement>("textbox", { name: "종료 쪽" });

describe("SaveReadingLogForm", () => {
  it("수정이면 책을 뺀 값을 PATCH로 보내고 성공을 한 번 알린다", async () => {
    const patch = vi.spyOn(apiClient, "patch").mockResolvedValue({});
    const onSaved = renderForm(LOG);

    fireEvent.change(endPageInput(), { target: { value: "42" } });
    submit();

    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1));
    expect(patch).toHaveBeenCalledWith("/api/reading-log/3", {
      startPage: 10,
      endPage: 42,
      startTime: "2026-01-03T14:30:00.000Z",
      endTime: "2026-01-03T15:20:00.000Z",
      date: "2026-01-03",
      memo: "좋았다",
    });
  });

  it("저장 버튼을 연달아 눌러도 요청은 한 번이다", async () => {
    const patch = vi
      .spyOn(apiClient, "patch")
      .mockReturnValue(new Promise(() => {}));
    renderForm(LOG);

    act(() => {
      const button = screen.getByRole("button", { name: "저장" });
      button.click();
      button.click();
    });

    const pending = await screen.findByRole<HTMLButtonElement>("button", {
      name: "저장 중…",
    });
    await waitFor(() => expect(patch).toHaveBeenCalled());
    expect(pending.disabled).toBe(true);
    expect(patch).toHaveBeenCalledTimes(1);
  });

  it("실패하면 안내를 보여주고 입력값을 남기며 다시 저장할 수 있다", async () => {
    const patch = vi
      .spyOn(apiClient, "patch")
      .mockRejectedValueOnce(APIError.network())
      .mockResolvedValueOnce({});
    const onSaved = renderForm(LOG);

    fireEvent.change(endPageInput(), { target: { value: "42" } });
    submit();

    expect(await screen.findByText(/서버에 연결할 수 없습니다/)).toBeTruthy();
    expect(endPageInput().value).toBe("42");
    expect(onSaved).not.toHaveBeenCalled();

    submit();

    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1));
    expect(patch).toHaveBeenCalledTimes(2);
  });

  it("서버 원문은 보여주지 않는다", async () => {
    vi.spyOn(apiClient, "patch").mockRejectedValue(
      new APIError("endPage must be an integer", "server", 400),
    );
    renderForm(LOG);

    submit();

    expect(await screen.findByText("잠시 후 다시 시도해 주세요.")).toBeTruthy();
    expect(screen.queryByText(/must be an integer/)).toBeNull();
  });

  it("고른 시각으로 독서 시간을 바로 보여준다", () => {
    renderForm(LOG);

    expect(screen.getByText("다음 날까지 50분 읽음")).toBeTruthy();
  });

  // 폼에 undefined를 넣으면 react-hook-form이 기본값을 되살려, 비우거나 고칠 수 없게 된다.
  it("날짜를 지우고 다른 날짜를 입력할 수 있다", async () => {
    const patch = vi.spyOn(apiClient, "patch").mockResolvedValue({});
    renderForm(LOG);
    const dateInput = screen.getByLabelText<HTMLInputElement>("날짜");

    fireEvent.click(screen.getByRole("button", { name: "날짜 지우기" }));
    expect(dateInput.value).toBe("");

    submit();
    expect(await screen.findByText("날짜를 입력해주세요.")).toBeTruthy();
    expect(patch).not.toHaveBeenCalled();

    fireEvent.change(dateInput, { target: { value: "2" } });
    expect(dateInput.value).toBe("2");
    fireEvent.change(dateInput, { target: { value: "20260102" } });
    submit();

    await waitFor(() => expect(patch).toHaveBeenCalled());
    expect(patch.mock.calls[0][1]).toMatchObject({ date: "2026-01-02" });
  });

  it("수정할 때 시각을 바꿀 수 있다", async () => {
    const patch = vi.spyOn(apiClient, "patch").mockResolvedValue({});
    renderForm(LOG);
    const hourInput = screen.getByLabelText<HTMLInputElement>("시작 시각");

    fireEvent.focus(hourInput);
    fireEvent.keyDown(hourInput, { key: "2" });
    fireEvent.keyDown(hourInput, { key: "2" });
    submit();

    await waitFor(() => expect(patch).toHaveBeenCalled());
    expect(patch.mock.calls[0][1]).toMatchObject({
      startTime: "2026-01-03T13:30:00.000Z",
    });
  });

  it("새 기록은 빠진 칸을 알려주고 요청하지 않는다", async () => {
    const post = vi.spyOn(apiClient, "post").mockResolvedValue({});
    renderForm();

    submit();

    expect(await screen.findByText("시작 시각을 입력해주세요.")).toBeTruthy();
    expect(screen.getByText("종료 쪽을 입력해주세요.")).toBeTruthy();
    expect(post).not.toHaveBeenCalled();
  });
});

describe("묶음 제목과 설명", () => {
  it("시각과 쪽을 묶고, 묶음마다 설명을 붙인다", () => {
    renderForm();

    const time = screen.getByRole("group", { name: "읽은 시간" });
    const pages = screen.getByRole("group", { name: "읽은 쪽" });
    expect(time.getAttribute("aria-describedby")).toBeTruthy();
    expect(
      document.getElementById(time.getAttribute("aria-describedby")!)
        ?.textContent,
    ).toBe("자정을 넘기면 다음 날로 계산해요");
    expect(
      document.getElementById(pages.getAttribute("aria-describedby")!)
        ?.textContent,
    ).toBe("읽던 쪽에서 이어서 시작해요");
  });

  it("수정할 때는 시작 쪽 설명을 보이지 않는다", () => {
    renderForm(LOG);

    expect(screen.queryByText("읽던 쪽에서 이어서 시작해요")).toBeNull();
    expect(
      screen
        .getByRole("group", { name: "읽은 쪽" })
        .hasAttribute("aria-describedby"),
    ).toBe(false);
  });

  it("메모는 선택 항목으로 표시한다", () => {
    renderForm();

    expect(screen.getByRole("textbox", { name: "메모 선택" })).toBeTruthy();
  });
});

describe("쪽 미리보기", () => {
  it("종료 쪽을 넣으면 읽은 쪽수와 끝난 지점을 보인다", async () => {
    renderForm();

    fireEvent.change(endPageInput(), { target: { value: "144" } });

    expect(
      await screen.findByText("24쪽 읽음 · 300쪽 중 48%까지"),
    ).toBeTruthy();
  });
});

// react-hook-form의 setFocus는 다음 틱에 포커스를 옮겨서 기다려야 한다.
describe("다 친 칸에서 다음 칸으로", () => {
  const press = (input: HTMLElement, ...keys: string[]) => {
    for (const key of keys) fireEvent.keyDown(input, { key });
  };

  const typeTime = (label: string, index: number, digits: string) => {
    const hourInput = screen.getByLabelText(label);
    fireEvent.focus(hourInput);
    press(hourInput, ...digits.slice(0, 2));
    press(screen.getAllByLabelText("분")[index], ...digits.slice(2));
  };

  it("날짜를 다 치면 시작 시각의 시 칸으로 간다", async () => {
    renderForm();
    const dateInput = screen.getByLabelText("날짜");

    // 실행일과 상관없는 지난 날짜
    fireEvent.change(dateInput, { target: { value: "2026010" } });
    fireEvent.change(dateInput, { target: { value: "20260102" } });

    await waitFor(() =>
      expect(document.activeElement).toBe(screen.getByLabelText("시작 시각")),
    );
  });

  it("시작 시각을 다 치면 종료 시각의 시 칸으로 간다", async () => {
    renderForm();

    typeTime("시작 시각", 0, "2130");

    await waitFor(() =>
      expect(document.activeElement).toBe(screen.getByLabelText("종료 시각")),
    );
  });

  it("종료 시각을 다 치면 시작 쪽으로 가고 미리 든 쪽이 선택돼 있다", async () => {
    renderForm();

    typeTime("종료 시각", 1, "2210");

    const startPage = screen.getByRole<HTMLInputElement>("textbox", {
      name: "시작 쪽",
    });
    await waitFor(() => expect(document.activeElement).toBe(startPage));
    expect([startPage.selectionStart, startPage.selectionEnd]).toEqual([
      0,
      "120".length,
    ]);
  });
});
