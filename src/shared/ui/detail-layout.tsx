import type { ReactNode } from "react";

interface DetailLayoutProps {
  children: ReactNode;
  /** 오른쪽 300px 레일. 본문을 돕는 정보를 둔다. */
  rail: ReactNode;
}

/**
 * 상세 화면의 두 단 배치. 좁으면 레일이 본문 아래로 내려간다.
 *
 * 화면 폭이 아니라 놓인 자리의 폭으로 가른다. 사이드바나 목록 옆에 놓이면 화면이 넓어도
 * 자리는 좁다.
 */
export function DetailLayout({ children, rail }: DetailLayoutProps) {
  return (
    <div className="@container w-full">
      <div className="mx-auto grid w-full max-w-280 gap-12 px-4 py-6 md:px-12 md:py-10 @min-[860px]:grid-cols-[minmax(0,1fr)_300px]">
        <div className="flex min-w-0 flex-col gap-12">{children}</div>
        <div className="flex min-w-0 flex-col gap-10 border-border @min-[860px]:border-l @min-[860px]:pl-8">
          {rail}
        </div>
      </div>
    </div>
  );
}
