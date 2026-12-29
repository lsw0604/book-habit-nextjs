import type { ReactNode } from "react";

import { cn } from "@/shared/lib/utils";

export interface DescriptionListItem {
  label: string;
  value: ReactNode;
}

interface DescriptionListProps {
  items: DescriptionListItem[];
  className?: string;
}

/**
 * 라벨-값 쌍을 행으로 나열한다. `dl`이라 스크린리더가 "작가, 김영하"처럼 짝으로 읽는다.
 *
 * 값이 없는 항목은 **호출부가 빼서 넘긴다.** 무엇이 없어도 되는 항목인지는 도메인이 안다.
 */
export function DescriptionList({ items, className }: DescriptionListProps) {
  return (
    <dl
      className={cn("divide-y divide-border text-sm leading-normal", className)}
    >
      {items.map((item) => (
        <div key={item.label} className="flex gap-4 py-2.5">
          <dt className="w-24 shrink-0 text-muted-foreground">{item.label}</dt>
          <dd className="min-w-0 flex-1 wrap-break-word text-foreground tabular-nums">
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
