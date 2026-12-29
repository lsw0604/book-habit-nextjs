import { fireEvent, render, screen } from "@testing-library/react";
import type { FormEvent } from "react";
import { describe, expect, it, vi } from "vitest";

import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogForm,
  DialogHeader,
  DialogTitle,
  useDialogCloseLock,
} from "./dialog";

function LockedContent({ isLocked }: { isLocked: boolean }) {
  useDialogCloseLock(isLocked);
  return <p>내용</p>;
}

const renderDialog = () => {
  const onOpenChange = vi.fn();

  render(
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>독서 기록 추가</DialogTitle>
        </DialogHeader>
        <DialogClose>닫기</DialogClose>
      </DialogContent>
    </Dialog>,
  );

  return onOpenChange;
};

describe("Dialog", () => {
  it("제목이 창의 이름이 된다", () => {
    renderDialog();

    expect(
      screen.getByRole("dialog", { name: "독서 기록 추가" }),
    ).toBeTruthy();
  });

  it("Escape를 누르면 닫기를 요청한다", () => {
    const onOpenChange = renderDialog();

    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });

    expect(onOpenChange).toHaveBeenCalledWith(false, expect.anything());
  });

  it("안의 내용이 잠그면 Escape와 닫기 버튼으로 닫히지 않고, 풀면 다시 닫힌다", () => {
    const onOpenChange = vi.fn();
    const ui = (isLocked: boolean) => (
      <Dialog open onOpenChange={onOpenChange}>
        <DialogContent>
          <DialogTitle>독서 기록 추가</DialogTitle>
          <LockedContent isLocked={isLocked} />
          <DialogClose>닫기</DialogClose>
        </DialogContent>
      </Dialog>
    );
    const { rerender } = render(ui(true));

    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    fireEvent.click(screen.getByRole("button", { name: "닫기" }));
    expect(onOpenChange).not.toHaveBeenCalled();

    rerender(ui(false));
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(onOpenChange).toHaveBeenCalledTimes(1);
  });

  it("잠근 내용이 사라지면 잠금도 풀린다", () => {
    const onOpenChange = vi.fn();
    const ui = (hasContent: boolean) => (
      <Dialog open onOpenChange={onOpenChange}>
        <DialogContent>
          <DialogTitle>독서 기록 추가</DialogTitle>
          {hasContent ? <LockedContent isLocked /> : null}
        </DialogContent>
      </Dialog>
    );
    const { rerender } = render(ui(true));

    rerender(ui(false));
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(onOpenChange).toHaveBeenCalledTimes(1);
  });

  it("닫기 버튼을 누르면 닫기를 요청한다", () => {
    const onOpenChange = renderDialog();

    fireEvent.click(screen.getByRole("button", { name: "닫기" }));

    expect(onOpenChange).toHaveBeenCalledWith(false, expect.anything());
  });
});

/** jsdom은 레이아웃을 계산하지 않아 스크롤 크기를 직접 정한다. */
function setScrollMetrics(
  element: HTMLElement,
  metrics: { scrollTop: number; clientHeight: number; scrollHeight: number },
) {
  for (const [key, value] of Object.entries(metrics)) {
    Object.defineProperty(element, key, { configurable: true, value });
  }
}

describe("DialogBody", () => {
  const renderBody = () => {
    render(
      <Dialog open>
        <DialogContent>
          <DialogTitle>독서 기록 추가</DialogTitle>
          <DialogBody>
            <p>긴 내용</p>
          </DialogBody>
        </DialogContent>
      </Dialog>,
    );

    return document.querySelector<HTMLElement>('[data-slot="dialog-body"]')!;
  };

  it("내용이 넘치지 않으면 위아래 어느 쪽에도 가려진 내용 표시가 없다", () => {
    const body = renderBody();

    setScrollMetrics(body, { scrollTop: 0, clientHeight: 300, scrollHeight: 300 });
    fireEvent.scroll(body);

    expect(body.hasAttribute("data-overflow-top")).toBe(false);
    expect(body.hasAttribute("data-overflow-bottom")).toBe(false);
  });

  it("스크롤 위치에 따라 내용이 가려진 쪽만 표시한다", () => {
    const body = renderBody();

    setScrollMetrics(body, { scrollTop: 0, clientHeight: 300, scrollHeight: 800 });
    fireEvent.scroll(body);
    expect(body.hasAttribute("data-overflow-top")).toBe(false);
    expect(body.hasAttribute("data-overflow-bottom")).toBe(true);

    setScrollMetrics(body, { scrollTop: 200, clientHeight: 300, scrollHeight: 800 });
    fireEvent.scroll(body);
    expect(body.hasAttribute("data-overflow-top")).toBe(true);
    expect(body.hasAttribute("data-overflow-bottom")).toBe(true);

    // 소수점 픽셀 때문에 끝까지 내려도 1px 못 미칠 수 있다.
    setScrollMetrics(body, { scrollTop: 499.5, clientHeight: 300, scrollHeight: 800 });
    fireEvent.scroll(body);
    expect(body.hasAttribute("data-overflow-top")).toBe(true);
    expect(body.hasAttribute("data-overflow-bottom")).toBe(false);
  });
});

describe("DialogForm", () => {
  it("스크롤 칸 밖의 바닥에 둔 저장 버튼으로도 폼이 제출된다", () => {
    const onSubmit = vi.fn((event: FormEvent) => event.preventDefault());

    render(
      <Dialog open>
        <DialogContent>
          <DialogTitle>독서 기록 추가</DialogTitle>
          <DialogForm onSubmit={onSubmit}>
            <DialogBody>
              <input aria-label="메모" />
            </DialogBody>
            <DialogFooter>
              <button type="submit">저장</button>
            </DialogFooter>
          </DialogForm>
        </DialogContent>
      </Dialog>,
    );

    const save = screen.getByRole("button", { name: "저장" });
    expect(save.closest('[data-slot="dialog-body"]')).toBeNull();

    fireEvent.click(save);
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
});
