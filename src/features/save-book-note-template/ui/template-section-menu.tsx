"use client";

import { ArrowDownIcon, ArrowUpIcon, EllipsisIcon, XIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button, Popover, PopoverContent, PopoverTrigger } from "@/shared/ui";

interface TemplateSectionMenuProps {
  /** 몇 번째 칸인지. 1부터 센다. */
  position: number;
  count: number;
  disabled: boolean;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onRemove: () => void;
}

const itemClassName = "justify-start px-2.5 font-normal text-foreground";

/** 칸의 순서 바꾸기와 빼기. 여러 칸을 이어서 옮길 수 있게, 옮겨도 닫지 않는다. */
export function TemplateSectionMenu({
  position,
  count,
  disabled,
  onMoveUp,
  onMoveDown,
  onRemove,
}: TemplateSectionMenuProps) {
  const [open, setOpen] = useState(false);
  const upRef = useRef<HTMLButtonElement>(null);
  const downRef = useRef<HTMLButtonElement>(null);
  const name = `${position}번째 칸 메뉴`;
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

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-1.5 right-0 text-muted-foreground pointer-coarse:top-1"
            aria-label={name}
            disabled={disabled}
            data-slot="template-section-menu"
          />
        }
      >
        <EllipsisIcon />
      </PopoverTrigger>
      <PopoverContent
        align="end"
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
        <Button
          variant="ghost"
          className="justify-start px-2.5 font-normal text-destructive-text hover:text-destructive-text"
          onClick={onRemove}
        >
          <XIcon />
          빼기
        </Button>
      </PopoverContent>
    </Popover>
  );
}
