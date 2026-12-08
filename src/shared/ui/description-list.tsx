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
 * 라벨-값 쌍을 나열하는 옅은 구획.
 *
 * `dl`을 쓰는 이유는 스크린리더가 "작가, 김영하"처럼 **짝으로** 읽어주기
 * 때문이다. 시각적으로도 좌우 정렬이 그 관계를 그대로 드러낸다.
 *
 * 값이 없는 항목은 **호출부가 빼서 넘긴다.** "역자: 정보 없음"을 남기면 번역서가
 * 아닌 책에까지 빈 줄이 생긴다 — 무엇이 "없어도 되는 항목"인지는 도메인이 알지
 * 이 컴포넌트가 알 수 없다.
 *
 * 값이 길어지면(저자 여러 명 등) 라벨을 밀어내므로 넘치는 쪽만 자른다.
 */
export function DescriptionList({ items, className }: DescriptionListProps) {
  return (
    <dl
      className={cn(
        "flex flex-col gap-2 rounded-xl bg-muted p-4 text-sm",
        className,
      )}
    >
      {items.map((item) => (
        <div
          key={item.label}
          className="flex items-center justify-between gap-4"
        >
          <dt className="shrink-0 font-medium text-muted-foreground">
            {item.label}
          </dt>
          <dd className="min-w-0 truncate font-semibold text-foreground">
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
