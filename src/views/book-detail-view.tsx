"use client";

import { NewspaperIcon } from "lucide-react";

import {
  BookOverview,
  BookOverviewSkeleton,
  useFetchBookDetail,
  type BookDetail,
} from "@/entities/book";
import { EmptyState, QueryState } from "@/shared/ui";

interface BookDetailViewProps {
  isbn: string;
}

export function BookDetailView({ isbn }: BookDetailViewProps) {
  const {
    data: book,
    error,
    isPending,
    isError,
    refetch,
  } = useFetchBookDetail(isbn);

  return (
    <QueryState
      isPending={isPending}
      isError={isError || !book}
      error={error}
      onRetry={refetch}
      errorTitle="책 정보를 불러오지 못했어요"
      skeleton={<BookDetailSkeleton />}
    >
      {book ? <BookDetailContent book={book} /> : null}
    </QueryState>
  );
}

/*
 * 검색 리스트가 ISSN에 링크를 걸지 않으므로 보통은 여기 닿지 않는다. 하지만 URL
 * 직접 입력·예전 링크·북마크로는 들어올 수 있어 같은 판단을 한 번 더 한다.
 * 목록에서만 막으면 "리스트에선 안 되는데 링크로는 되네"가 되어 규칙이 새어 나간다.
 */
function BookDetailContent({ book }: { book: BookDetail }) {
  if (book.identifier?.type === "ISSN") {
    return (
      <EmptyState
        icon={NewspaperIcon}
        title="정기간행물은 기록할 수 없어요"
        description="잡지·학술지는 아직 지원하지 않습니다. 단행본을 검색해 주세요."
      />
    );
  }

  return (
    /*
     * 읽기 폭을 max-w-3xl로 제한한다. lg 이상에서 detail 패널이 넓어지면
     * 책 소개 본문이 한 줄에 100자 넘게 흘러 읽기 어려워진다(⑤ 컨테이너 규칙).
     */
    <article className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-4 md:p-6">
      <BookOverview book={book} />
    </article>
  );
}

/** 실물과 같은 태그·같은 여백을 쓴다(DESIGN.md ⑦). 줄 높이가 튀면 스켈레톤이 오히려 지연으로 느껴진다. */
function BookDetailSkeleton() {
  return (
    <div
      aria-busy
      aria-label="책 정보를 불러오는 중"
      className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-4 md:p-6"
    >
      <BookOverviewSkeleton />
    </div>
  );
}
