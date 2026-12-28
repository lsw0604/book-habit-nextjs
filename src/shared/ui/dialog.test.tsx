import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "./dialog";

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

  it("닫기 버튼을 누르면 닫기를 요청한다", () => {
    const onOpenChange = renderDialog();

    fireEvent.click(screen.getByRole("button", { name: "닫기" }));

    expect(onOpenChange).toHaveBeenCalledWith(false, expect.anything());
  });
});
