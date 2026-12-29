"use client";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import * as React from "react";

import { cn } from "@/shared/lib/utils";

import {
  modalBodyClassName,
  modalDescriptionClassName,
  modalFooterClassName,
  modalFormClassName,
  modalHeaderClassName,
  modalOverlayClassName,
  modalPopupClassName,
  modalTitleClassName,
} from "./modal-shell";

const DialogCloseLockContext = React.createContext<
  ((isLocked: boolean) => void) | null
>(null);

/** 보기·입력용 창. 어느 창을 쓸지와 닫히는 규칙은 이 폴더의 CLAUDE.md. */
function Dialog({ onOpenChange, ...props }: DialogPrimitive.Root.Props) {
  const [isCloseLocked, setIsCloseLocked] = React.useState(false);

  return (
    <DialogCloseLockContext value={setIsCloseLocked}>
      <DialogPrimitive.Root
        onOpenChange={(open, eventDetails) => {
          if (!open && isCloseLocked) {
            eventDetails.cancel();
            return;
          }
          onOpenChange?.(open, eventDetails);
        }}
        {...props}
      />
    </DialogCloseLockContext>
  );
}

/**
 * `isLocked`인 동안 이 컴포넌트를 담은 `Dialog`가 ESC·딤 클릭·닫기 버튼으로 닫히지 않게 한다.
 * 저장 중에 창이 닫히면 실패했을 때 안내를 볼 곳이 없고 입력값도 사라진다.
 *
 * 저장 상태는 폼이, 여닫음은 폼을 담은 쪽이 갖고 있어 창이 둘을 잇는다. 호출부가 `open`을
 * 바꿔 닫는 것은 막지 않는다. `Dialog` 밖에서 쓰면 아무 일도 하지 않는다.
 */
function useDialogCloseLock(isLocked: boolean) {
  const setIsCloseLocked = React.use(DialogCloseLockContext);

  React.useEffect(() => {
    if (!isLocked) return;

    setIsCloseLocked?.(true);
    return () => setIsCloseLocked?.(false);
  }, [isLocked, setIsCloseLocked]);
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

/** 창이 낮아도 남겨 두는 본문 높이(px). 라벨과 입력칸 하나 남짓이다. */
const BODY_MIN_HEIGHT = 96;

/**
 * 창에서 스크롤되는 가운데 칸. 머리와 바닥은 늘 보이고 이 칸만 스크롤된다.
 * `className`은 스크롤 칸이 아니라 그 안의 내용 상자에 붙는다.
 */
function DialogBody({
  className,
  children,
  ref,
  ...props
}: React.ComponentProps<"div">) {
  const viewportRef = React.useRef<HTMLDivElement>(null);
  const contentRef = React.useRef<HTMLDivElement>(null);
  const [overflow, setOverflow] = React.useState({ top: false, bottom: false });

  // 호출부가 넘긴 ref가 안쪽 ref를 덮어쓰면 아래 측정이 시작되지 않는다. 둘 다 채운다.
  const setViewportRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      viewportRef.current = node;
      if (typeof ref === "function") return ref(node);
      if (ref) ref.current = node;
    },
    [ref],
  );

  React.useEffect(() => {
    const viewport = viewportRef.current;
    const content = contentRef.current;
    if (!viewport || !content) return;

    const update = () => {
      // 창이 낮으면 머리·바닥은 그대로이고 이 칸만 줄어 입력칸이 반 칸까지 납작해진다.
      // 최소 높이를 주면 그보다 줄어야 할 때 창 전체 스크롤로 넘어간다. CSS의
      // `min-h-24`로 주지 않는 이유는 칸 하나짜리 짧은 창에 빈자리가 생기기 때문이다.
      // 그래서 내용 높이와 최소 높이 중 작은 쪽을 준다.
      const style = getComputedStyle(viewport);
      const frame =
        parseFloat(style.paddingTop) +
        parseFloat(style.paddingBottom) +
        parseFloat(style.borderTopWidth) +
        parseFloat(style.borderBottomWidth);
      const natural = content.getBoundingClientRect().height + (frame || 0);
      viewport.style.minHeight = `${Math.min(natural, BODY_MIN_HEIGHT)}px`;

      const top = viewport.scrollTop > 0;
      // 소수점 픽셀 때문에 끝까지 내려도 1px 못 미칠 수 있다.
      const bottom =
        viewport.scrollTop + viewport.clientHeight < viewport.scrollHeight - 1;
      setOverflow((prev) =>
        prev.top === top && prev.bottom === bottom ? prev : { top, bottom },
      );
    };

    update();
    viewport.addEventListener("scroll", update, { passive: true });
    // 창 높이가 바뀌거나(키보드, 회전) 내용이 늘어날 때(오류 문구, 펼친 칸)도 다시 잰다.
    const observer =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update);
    observer?.observe(viewport);
    observer?.observe(content);

    return () => {
      viewport.removeEventListener("scroll", update);
      observer?.disconnect();
    };
  }, []);

  return (
    <div
      {...props}
      ref={setViewportRef}
      data-slot="dialog-body"
      data-overflow-top={overflow.top ? "" : undefined}
      data-overflow-bottom={overflow.bottom ? "" : undefined}
      className={modalBodyClassName}
    >
      <div ref={contentRef} className={className}>
        {children}
      </div>
    </div>
  );
}

/**
 * 창 안의 입력 폼. 바닥(`DialogFooter`)을 `DialogBody` 밖, 이 폼 안에 둔다.
 * 보통 `<form>`은 창 높이에 맞춰 줄지 않아 `DialogBody`가 스크롤되지 않는다.
 */
function DialogForm({ className, ...props }: React.ComponentProps<"form">) {
  return (
    <form
      data-slot="dialog-form"
      className={cn(modalFormClassName, className)}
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
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogForm,
  DialogHeader,
  DialogTitle,
  useDialogCloseLock,
};
