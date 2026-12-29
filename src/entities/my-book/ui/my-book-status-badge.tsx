import { cn } from "@/shared/lib";

import { MY_BOOK_STATUS, type MyBookStatus } from "../model";

const STATUS_PRESET = {
  [MY_BOOK_STATUS.WANT_TO_READ]: {
    label: "읽고 싶음",
    dotClassName: "border-[1.5px] border-input",
  },
  [MY_BOOK_STATUS.CURRENTLY_READING]: {
    label: "읽는 중",
    dotClassName: "bg-primary",
  },
  [MY_BOOK_STATUS.READ]: { label: "완독", dotClassName: "bg-foreground" },
} as const;

/** 독서 상태. 색 면 배지 대신 점과 글자로 나타낸다(DESIGN.md Colors). */
export function MyBookStatusBadge({ status }: { status: MyBookStatus }) {
  const { label, dotClassName } = STATUS_PRESET[status];

  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 text-[0.8125rem] leading-normal whitespace-nowrap text-foreground-variant">
      <span aria-hidden className={cn("size-2 rounded-full", dotClassName)} />
      {label}
    </span>
  );
}
