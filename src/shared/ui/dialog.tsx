"use client";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import * as React from "react";

import { cn } from "@/shared/lib/utils";

import {
  modalDescriptionClassName,
  modalFooterClassName,
  modalHeaderClassName,
  modalOverlayClassName,
  modalPopupClassName,
  modalTitleClassName,
} from "./modal-shell";

/**
 * 보기·입력용 창(DESIGN.md ④). 되돌릴 수 없는 액션의 확인은 `AlertDialog`를 쓴다.
 *
 * 바깥(딤)을 누르면 닫힌다. 입력 중인 폼을 담을 때는 `disablePointerDismissal`을 켠다 —
 * 거기서는 딤 클릭이 '취소'가 아니라 '작성 중인 내용 폐기'가 되기 때문이다.
 */
function Dialog({ ...props }: DialogPrimitive.Root.Props) {
  return <DialogPrimitive.Root {...props} />;
}

function DialogContent({ className, ...props }: DialogPrimitive.Popup.Props) {
  return (
    // 이 `data-slot`을 보고 안에서 뜨는 Popover가 창 위로 올라온다(popover.tsx).
    <DialogPrimitive.Portal data-slot="dialog-portal">
      <DialogPrimitive.Backdrop
        data-slot="dialog-overlay"
        className={modalOverlayClassName}
      />
      <DialogPrimitive.Popup
        data-slot="dialog-content"
        className={cn(modalPopupClassName, className)}
        {...props}
      />
    </DialogPrimitive.Portal>
  );
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn(modalHeaderClassName, className)}
      {...props}
    />
  );
}

function DialogTitle({ className, ...props }: DialogPrimitive.Title.Props) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn(modalTitleClassName, className)}
      {...props}
    />
  );
}

function DialogDescription({
  className,
  ...props
}: DialogPrimitive.Description.Props) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn(modalDescriptionClassName, className)}
      {...props}
    />
  );
}

function DialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(modalFooterClassName, className)}
      {...props}
    />
  );
}

function DialogClose({ ...props }: DialogPrimitive.Close.Props) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />;
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
};
