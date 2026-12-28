import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  Dialog,
  DialogClose,
  DialogContent,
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
