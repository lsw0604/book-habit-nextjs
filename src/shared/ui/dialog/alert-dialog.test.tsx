import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "./alert-dialog";

const renderAlertDialog = () => {
  const onOpenChange = vi.fn();
  const onAction = vi.fn();

  render(
    <AlertDialog open onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>이 기록을 삭제할까요?</AlertDialogTitle>
          <AlertDialogDescription>되돌릴 수 없어요.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>취소</AlertDialogCancel>
          <AlertDialogAction onClick={onAction}>삭제</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>,
  );

  return { onOpenChange, onAction };
};

describe("AlertDialog", () => {
  it("제목이 확인 창의 이름이 된다", () => {
    renderAlertDialog();

    expect(
      screen.getByRole("alertdialog", { name: "이 기록을 삭제할까요?" }),
    ).toBeTruthy();
  });

  it("바깥(딤)을 눌러도 닫기를 요청하지 않는다", () => {
    const { onOpenChange } = renderAlertDialog();
    const backdrop = document.querySelector(
      '[data-slot="alert-dialog-overlay"]',
    );

    expect(backdrop).not.toBeNull();
    fireEvent.pointerDown(backdrop!);
    fireEvent.mouseDown(backdrop!);
    fireEvent.click(backdrop!);

    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("Escape를 누르면 닫기를 요청한다", () => {
    const { onOpenChange } = renderAlertDialog();

    fireEvent.keyDown(screen.getByRole("alertdialog"), { key: "Escape" });

    expect(onOpenChange).toHaveBeenCalledWith(false, expect.anything());
  });

  it("실행 버튼은 창을 닫지 않는다 — 실패하면 열린 채 오류를 보여야 한다", () => {
    const { onOpenChange, onAction } = renderAlertDialog();

    fireEvent.click(screen.getByRole("button", { name: "삭제" }));

    expect(onAction).toHaveBeenCalledTimes(1);
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("취소 버튼은 닫기를 요청한다", () => {
    const { onOpenChange } = renderAlertDialog();

    fireEvent.click(screen.getByRole("button", { name: "취소" }));

    expect(onOpenChange).toHaveBeenCalledWith(false, expect.anything());
  });

  it("키보드와 스크린리더는 취소를 실행보다 먼저 만난다", () => {
    renderAlertDialog();

    const [first, second] = screen.getAllByRole("button");
    expect(first.textContent).toBe("취소");
    expect(second.textContent).toBe("삭제");
  });
});
