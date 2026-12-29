import type { ReactNode } from "react";

import { Skeleton, Thumbnail } from "@/shared/ui";

/** 표지 폭. `sizes`가 폭과 어긋나면 `next/image`가 잘못된 해상도를 받아 온다. */
const COVER = {
  className: "w-24 sm:w-32",
  sizes: "(max-width: 640px) 96px, 128px",
} as const;

interface BookDetailHeaderProps {
  title: string;
  coverImage: string | null;
  /** 제목 아래 한 줄 정보(저자 · 출판사 · 출판일). */
  meta: string;
  /** 그 아래에 오는 화면별 내용. */
  children?: ReactNode;
}

/** 상세 화면 최상단: 표지 + 제목 + 한 줄 정보 + 화면별 내용. */
export function BookDetailHeader({
  title,
  coverImage,
  meta,
  children,
}: BookDetailHeaderProps) {
  return (
    <header className="flex gap-4 sm:gap-6">
      {/* 책마다 원본 비율이 달라 틀만 고정하고, 표지는 잘리지 않게 전부 보인다. */}
      <div className={`aspect-5/7 shrink-0 self-start ${COVER.className}`}>
        <Thumbnail
          src={coverImage}
          alt={`${title} 표지`}
          sizes={COVER.sizes}
          objectFit="contain"
          priority
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl leading-tight font-bold tracking-[-0.02em] text-title md:text-[2rem]">
            {title}
          </h1>
          <p className="text-sm leading-normal text-muted-foreground tabular-nums">
            {meta}
          </p>
        </div>

        {children}
      </div>
    </header>
  );
}

/**
 * 실물과 같은 태그·같은 여백을 쓴다(DESIGN.md). 본체와 한 파일에 두는 이유는
 * 골격이 바뀌면 이쪽도 같이 바뀌어야 하는데, 떨어져 있으면 한쪽만 고치게 되기 때문이다.
 */
export function BookDetailHeaderSkeleton({
  children,
}: {
  children?: ReactNode;
}) {
  return (
    <div className="flex gap-4 sm:gap-6">
      <Skeleton
        className={`aspect-5/7 shrink-0 self-start rounded-[4px] ${COVER.className}`}
      />

      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-5 w-1/2" />
        {children}
      </div>
    </div>
  );
}
