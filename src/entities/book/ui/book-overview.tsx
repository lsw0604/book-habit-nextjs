import { ExternalLinkIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { cn } from "@/shared/lib";
import { buttonVariants, Section, Skeleton } from "@/shared/ui";

import { formatNamesShort, formatPubDate } from "../lib/book.formatter";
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
 * 상세 화면 머리. 검색 상세와 서재 상세가 함께 쓴다 — 같은 책을 두 경로로 볼 뿐인데
 * 배치가 다르면 다른 책처럼 읽힌다. 화면마다 다른 것은 `children`뿐이다.
 */
export function BookOverview({
  book,
  children,
}: {
  book: BookOverviewInfo;
  children?: ReactNode;
}) {
  const meta = [
    formatNamesShort(book.authors) ?? "저자 미상",
    book.publisher,
    formatPubDate(book.pubDate),
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <BookDetailHeader
      title={book.title}
      coverImage={book.coverImage}
      meta={meta}
    >
      {children}
    </BookDetailHeader>
  );
}

/** 서지 표와 출처 링크. 쪽수가 보이는 화면에는 출처가 꼭 있어야 해서 둘을 묶는다. */
export function BookInfoSection({ book }: { book: BookOverviewInfo }) {
  return (
    <Section title="책 정보" className="gap-2">
      <BookInfoTable book={book} />

      {book.url ? (
        <Link
          href={book.url}
          target="_blank"
          rel="noreferrer noopener"
          // 글자가 곧 경계라 좌우 여백이 남으면 위 표보다 들여쓰인 것처럼 보인다.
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
    </Section>
  );
}

/** `children`은 슬롯 자리를 메운다. */
export function BookOverviewSkeleton({ children }: { children?: ReactNode }) {
  return <BookDetailHeaderSkeleton>{children}</BookDetailHeaderSkeleton>;
}

export function BookInfoSectionSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <Skeleton className="h-6 w-20" />
      <Skeleton className="h-48 w-full" />
    </div>
  );
}
