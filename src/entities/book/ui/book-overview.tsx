import { ExternalLinkIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { cn } from "@/shared/lib";
import { buttonVariants, Skeleton } from "@/shared/ui";

import {
  BookDetailHeader,
  BookDetailHeaderSkeleton,
} from "./book-detail-header";
import { BookInfoTable, type BookInfo } from "./book-info-table";

/**
 * 이 블록의 계약 — 그리는 데 필요한 값만, 도메인 값으로 받는다.
 *
 * `BookDetail`에서 파생(`Pick`)하지 않고 독립 타입으로 두는 이유: 검색 상세와 서재
 * 상세가 이 블록을 공유하는 건 **UX 때문이지 데이터가 같아서가 아니다.** 서재 항목의
 * 책 정보는 별개 슬라이스(`entities/my-book`)의 별개 모델이고, 이름이 같은 필드도
 * 뜻이 다를 수 있다(서재의 쪽수는 사용자가 판본에 맞게 고친 값이 우선한다). 그래서
 * 계약은 이 컴포넌트가 소유하고, 어떤 값을 넣을지는 조합하는 상위 레이어(views)가
 * 정한다(골든룰 3).
 */
export interface BookOverviewInfo extends BookInfo {
  title: string;
  coverImage: string | null;
  /**
   * YES24 상품 링크. 없으면 링크도 출처 표기도 만들지 않는다. 있으면 **반드시**
   * 출처와 함께 보인다 — 서지 표의 쪽수가 YES24에서 온 값일 수 있어 YES24 Open API
   * 약관(제6조)이 출처 표기를 요구한다.
   */
  url: string | null;
}
/**
 * 상세 화면의 **책 부분 전체**: 표지·제목 → 화면별 슬롯 → 서지 표 → 출처 링크.
 *
 * 검색 상세와 서재 상세가 이 컴포넌트 하나를 공유한다. 같은 책을 두 경로로
 * 보는 것뿐인데 표지 크기나 표 위치가 다르면 다른 데이터처럼 읽힌다. 전에는
 * 두 화면이 `BookDetailHeader`와 `BookInfoTable`을 각자 조립해서, 조립 방식이
 * 조용히 갈라졌다(표지 크기 2종, 서지 표 위치 2종, 원본 링크는 한쪽만) — 그래서
 * 조립까지 여기로 끌어올렸다.
 *
 * 화면마다 다른 것은 `children`으로 들어오는 **부가 정보뿐**이다. 검색 상세는
 * 서재 담기 CTA, 서재 상세는 상태·평점·진행률이 그 자리에 온다.
 */
export function BookOverview({
  book,
  children,
}: {
  book: BookOverviewInfo;
  children?: ReactNode;
}) {
  return (
    <>
      <BookDetailHeader title={book.title} coverImage={book.coverImage}>
        {children}

        <BookInfoTable book={book} />

        {book.url ? (
          <Link
            href={book.url}
            target="_blank"
            rel="noreferrer noopener"
            /*
             * size가 주는 좌우 padding을 지운다. link variant는 텍스트가 곧
             * 경계라, padding이 남으면 위 정보 블록보다 들여쓰인 것처럼 보인다.
             */
            className={cn(
              buttonVariants({ variant: "link", size: "sm" }),
              "self-start px-0",
            )}
          >
            정보 제공: YES24
            <ExternalLinkIcon />
            <span className="sr-only">(새 창에서 열림)</span>
          </Link>
        ) : null}
      </BookDetailHeader>
    </>
  );
}

/** 실물과 같은 태그·같은 여백을 쓴다(DESIGN.md ⑦). `children`은 슬롯 자리를 메운다. */
export function BookOverviewSkeleton({ children }: { children?: ReactNode }) {
  return (
    <>
      <BookDetailHeaderSkeleton>
        {children}
        {/* 서지 표 5행 + 출처 링크 */}
        <Skeleton className="h-40 w-full rounded-xl" />
        <Skeleton className="h-5 w-28" />
      </BookDetailHeaderSkeleton>
    </>
  );
}
