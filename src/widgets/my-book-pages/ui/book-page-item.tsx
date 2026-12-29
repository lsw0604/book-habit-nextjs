"use client";

import { EllipsisIcon, PencilIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";

import { cn } from "@/shared/lib";
import { Button, Popover, PopoverContent, PopoverTrigger } from "@/shared/ui";

import { describeReadingLog, nameReadingLog, type BookPageEntry } from "../lib";

interface BookPageItemProps {
  entry: BookPageEntry;
  today: Date | null;
  onEdit: () => void;
  onDelete: () => void;
}

const metaClassName =
  "text-[0.8125rem] leading-5 text-muted-foreground tabular-nums";

/** 쪽 순서 목록의 한 줄. 인용구가 가장 진하고, 메모, 기록 한 줄 순으로 옅어진다. */
export function BookPageItem({
  entry,
  today,
  onEdit,
  onDelete,
}: BookPageItemProps) {
  const isQuote = entry.kind === "quote";

  return (
    <li
      className={cn(
        "grid grid-cols-[3rem_minmax(0,1fr)_auto] items-start gap-x-3 sm:grid-cols-[3.25rem_minmax(0,1fr)_auto] sm:gap-x-4",
        // 터치 기기에서는 줄도 44px로 둔다. 낮으면 위아래 메뉴 버튼이 겹친다.
        isQuote ? "py-3.5" : "py-2.5 pointer-coarse:py-3",
      )}
    >
      {/* 인용구는 첫 줄이 27px이라 쪽 번호를 그 가운데로 내린다. */}
      <span className={cn(metaClassName, "text-right", isQuote && "pt-1")}>
        {entry.page}쪽
      </span>

      {isQuote ? (
        <blockquote className="text-[1.0625rem] leading-[1.6] font-semibold wrap-break-word whitespace-pre-wrap text-title">
          {entry.quote.content}
        </blockquote>
      ) : (
        <div className="flex min-w-0 flex-col gap-1.5">
          <p className={metaClassName}>
            {describeReadingLog(entry.log, today)}
          </p>
          {entry.log.memo ? (
            <p className="text-base leading-[1.6] wrap-break-word whitespace-pre-wrap text-foreground">
              {entry.log.memo}
            </p>
          ) : null}
        </div>
      )}

      <BookPageMenu
        name={
          isQuote ? `${entry.page}쪽 인용구` : nameReadingLog(entry.log, today)
        }
        // 누르는 영역은 그대로 두고 위아래를 당겨 아이콘을 첫 줄에 맞춘다.
        className={
          isQuote
            ? "-my-1.5 pointer-coarse:-my-2"
            : "-my-2.5 pointer-coarse:-my-3"
        }
        onEdit={onEdit}
        onDelete={onDelete}
      />
    </li>
  );
}

function BookPageMenu({
  name,
  className,
  onEdit,
  onDelete,
}: {
  name: string;
  className: string;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const [open, setOpen] = useState(false);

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
            className={cn("text-muted-foreground", className)}
            aria-label={`${name} 메뉴`}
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
