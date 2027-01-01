"use client";

import { ArrowDownIcon, ArrowUpIcon, GripVerticalIcon } from "lucide-react";
import { useEffect, useRef, useState, type ComponentProps } from "react";

import { cn } from "@/shared/lib";
import { Button, Popover, PopoverContent, PopoverTrigger } from "@/shared/ui";

interface TemplateSectionHandleProps {
  /** 몇 번째 칸인지. 1부터 센다. */
  position: number;
  count: number;
  disabled: boolean;
  /** 끌기를 시작하는 요소로 알린다. */
  dragRef: (element: HTMLElement | null) => void;
  dragListeners: Pick<ComponentProps<"button">, "onPointerDown"> | undefined;
  onMoveUp: () => void;
  onMoveDown: () => void;
}

const itemClassName =
  // 면을 깔면 마우스를 올린 항목처럼 보여 글씨만 흐리게 한다.
  "justify-start px-2.5 font-normal text-foreground disabled:bg-transparent";

/**
 * 칸의 순서를 바꾸는 손잡이. 끌면 옮기고, 누르면 위로·아래로가 나온다. 끌기만 두면 키보드와
 * 낭독기로는 옮길 수 없다. 메뉴는 이어서 옮길 수 있게 옮겨도 닫지 않는다.
 */
export function TemplateSectionHandle({
  position,
  count,
  disabled,
  dragRef,
  dragListeners,
  onMoveUp,
  onMoveDown,
}: TemplateSectionHandleProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const upRef = useRef<HTMLButtonElement>(null);
  const downRef = useRef<HTMLButtonElement>(null);
  const name = `${position}번째 칸 옮기기`;
  const isFirst = position === 1;
  const isLast = position === count;

  // 끝까지 옮기면 누르던 항목이 비활성이 되어 포커스를 잃는다.
  useEffect(() => {
    if (!open) return;
    if (isFirst && document.activeElement === upRef.current) {
      downRef.current?.focus();
    }
    if (isLast && document.activeElement === downRef.current) {
      upRef.current?.focus();
    }
  }, [open, isFirst, isLast]);

  // 옮긴 칸이 창 밖으로 나가지 않게 한다. Chrome은 스스로 맞추지만 Safari는 그러지 않는다.
  const positionRef = useRef(position);
  useEffect(() => {
    if (positionRef.current === position) return;
    positionRef.current = position;
    if (open) {
      triggerRef.current?.closest("li")?.scrollIntoView?.({ block: "nearest" });
    }
  }, [open, position]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <button
            ref={(element: HTMLButtonElement | null) => {
              triggerRef.current = element;
              dragRef(element);
            }}
            type="button"
            className={cn(
              "relative -ml-1 flex h-10 w-6 shrink-0 cursor-grab items-center justify-center rounded-sm text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing disabled:cursor-not-allowed disabled:text-disabled-foreground",
              // 손가락으로 끌 때 화면이 스크롤되지 않게 한다.
              "touch-none",
              // 아이콘만 보이지만 손가락으로는 44px 안을 잡을 수 있다.
              "pointer-coarse:h-11 pointer-coarse:after:absolute pointer-coarse:after:-inset-x-2.5 pointer-coarse:after:inset-y-0",
            )}
            aria-label={name}
            disabled={disabled}
            {...dragListeners}
          />
        }
      >
        <GripVerticalIcon className="size-4" />
      </PopoverTrigger>
      <PopoverContent
        align="start"
        sideOffset={4}
        aria-label={name}
        className="flex w-36 flex-col p-1.5"
      >
        <Button
          ref={upRef}
          variant="ghost"
          className={itemClassName}
          disabled={isFirst}
          onClick={onMoveUp}
        >
          <ArrowUpIcon />
          위로
        </Button>
        <Button
          ref={downRef}
          variant="ghost"
          className={itemClassName}
          disabled={isLast}
          onClick={onMoveDown}
        >
          <ArrowDownIcon />
          아래로
        </Button>
      </PopoverContent>
    </Popover>
  );
}
