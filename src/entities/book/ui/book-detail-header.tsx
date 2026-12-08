import type { ReactNode } from "react";

import { Skeleton, Thumbnail } from "@/shared/ui";

/**
 * 표지 규격. `sizes`를 폭과 한 쌍으로 묶는 이유는 둘이 어긋나면 `next/image`가
 * 잘못된 해상도를 받아오기 때문이다 — 폭만 바꾸고 `sizes`를 두고 오는 실수를 막는다.
 *
 * 전에는 화면별로 `default`/`lg` 두 단계를 뒀다("내 기록을 보러 온 화면은 표지를
 * 한 단계 물린다"). 같은 책을 두 경로로 볼 뿐인데 표지 크기가 달라 다른 화면처럼
 * 읽혀서 한 단계로 합쳤다 — 화면별 강조보다 두 상세의 일관성을 택한 결정이다.
 */
const COVER = {
  className: "w-40 sm:w-48",
  sizes: "(max-width: 640px) 160px, 192px",
} as const;

interface BookDetailHeaderProps {
  title: string;
  coverImage: string | null;
  /**
   * 제목 블록 아래에 오는 화면별 내용. 보통은 `BookOverview`가 채우므로 이
   * 컴포넌트를 직접 쓰는 일은 드물다.
   *
   * 여기서 슬롯이 맞는 이유는 이 헤더가 **자기 데이터를 갖지 않기** 때문이다.
   * 호출부가 이미 모든 값을 쥐고 있어 그대로 채워 넣을 수 있다(`MyBookShelfStatus`가
   * 슬롯을 버린 건 반대 경우였다 — 슬롯에 넣을 UI가 그 안에서만 아는 값을 필요로 했다).
   */
  children?: ReactNode;
}

/**
 * 상세 화면 최상단: 표지 + 제목 + 화면별 내용.
 *
 * 검색 상세와 서재 상세가 **같은 골격**을 쓴다. 같은 책을 두 경로로 보는데
 * 표지 위치나 제목 크기가 다르면 다른 화면처럼 읽힌다.
 */
export function BookDetailHeader({
  title,
  coverImage,
  children,
}: BookDetailHeaderProps) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:gap-6">
      {/*
       * 표지 비율은 aspect로 고정한다. 책마다 원본 비율이 달라 고정 높이를 주면
       * 어떤 책은 잘리고 어떤 책은 여백이 남는다. 상세 화면은 표지 전체를
       * 보여주는 자리라 objectFit도 contain이다(리스트 썸네일은 cover).
       */}
      <div className={`aspect-5/7 shrink-0 self-start ${COVER.className}`}>
        <Thumbnail
          src={coverImage}
          alt={`${title} 표지`}
          sizes={COVER.sizes}
          objectFit="contain"
          priority
          className="shadow-elevation-1"
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <h1 className="text-[1.75rem] leading-tight font-bold tracking-[-0.01em] text-title md:text-[2rem]">
          {title}
        </h1>

        {children}
      </div>
    </header>
  );
}

/**
 * 실물과 같은 태그·같은 여백을 쓴다(DESIGN.md ⑦). 본체와 한 파일에 두는 이유는
 * 골격이 바뀌면 이쪽도 같이 바뀌어야 하는데, 떨어져 있으면 한쪽만 고치게 되기 때문이다.
 */
export function BookDetailHeaderSkeleton({
  children,
}: {
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:gap-6">
      <Skeleton
        className={`aspect-5/7 shrink-0 self-start rounded-[4px] ${COVER.className}`}
      />

      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <Skeleton className="h-8 w-3/4" />
        {children}
      </div>
    </div>
  );
}
