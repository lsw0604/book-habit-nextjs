import type { ReactNode } from "react";

import { cn } from "@/shared/lib/utils";

interface SectionProps {
  title: string;
  children: ReactNode;
  className?: string;
}

/**
 * 제목 있는 본문 구획. 제목은 DESIGN.md ③의 H2 스케일을 쓴다.
 *
 * 화면마다 H2 클래스 문자열을 복붙하면 `md:` 축소 단계나 tracking이 조용히
 * 갈라진다 — 상세 화면 둘이 이미 같은 문자열을 들고 있어서 여기로 모았다.
 */
export function Section({ title, children, className }: SectionProps) {
  return (
    <section className={cn("flex flex-col gap-2", className)}>
      <h2 className="text-xl leading-[1.3] font-bold tracking-[-0.01em] text-title md:text-2xl">
        {title}
      </h2>
      {children}
    </section>
  );
}
