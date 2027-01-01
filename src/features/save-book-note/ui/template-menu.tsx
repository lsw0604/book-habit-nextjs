"use client";

import { EllipsisIcon, PencilIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";

import { Button, Popover, PopoverContent, PopoverTrigger } from "@/shared/ui";

interface TemplateMenuProps {
  name: string;
  disabled: boolean;
  onEdit: () => void;
  onDelete: () => void;
}

/** 고른 내 기록법을 고치고 지우는 메뉴. */
export function TemplateMenu({
  name,
  disabled,
  onEdit,
  onDelete,
}: TemplateMenuProps) {
  const [open, setOpen] = useState(false);
  const label = `${name} 메뉴`;

  const choose = (action: () => void) => {
    setOpen(false);
    action();
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="text-muted-foreground"
            aria-label={label}
            disabled={disabled}
          />
        }
      >
        <EllipsisIcon />
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={4}
        aria-label={label}
        className="flex w-36 flex-col p-1.5"
      >
        <Button
          variant="ghost"
          className="justify-start px-2.5 font-normal text-foreground"
          onClick={() => choose(onEdit)}
        >
          <PencilIcon />
          수정
        </Button>
        <Button
          variant="ghost"
          className="justify-start px-2.5 font-normal text-destructive-text hover:text-destructive-text"
          onClick={() => choose(onDelete)}
        >
          <Trash2Icon />
          삭제
        </Button>
      </PopoverContent>
    </Popover>
  );
}
