import type { ReactNode } from "react";

import { cn } from "@/shared/lib/utils";

interface SectionProps {
  title: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}

/**
 * 제목 있는 본문 구획. 제목은 크기가 아니라 굵기로만 구분한다(DESIGN.md Typography).
 * `action`은 제목 오른쪽 끝에 놓인다. 구역마다 버튼 자리가 달라지지 않게 여기서 잡는다.
 */
export function Section({ title, action, children, className }: SectionProps) {
  return (
    <section className={cn("flex flex-col gap-4", className)}>
      <div className="flex min-h-8 items-center justify-between gap-4">
        <h2 className="text-base leading-normal font-semibold text-title">
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}
