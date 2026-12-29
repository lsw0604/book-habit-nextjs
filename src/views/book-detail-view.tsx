"use client";

import {
  BookInfoSection,
  BookInfoSectionSkeleton,
  BookOverview,
  BookOverviewSkeleton,
  useFetchBookDetail,
  type BookDetail,
} from "@/entities/book";
import { MyBookShelfStatus } from "@/widgets/my-book-shelf-status";
import { QueryState, Skeleton } from "@/shared/ui";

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
 * 정기간행물(ISSN) 분기는 두지 않는다. 상세 조회 API가 ISBN만 받으므로 ISSN으로
 * 들어오면 조회 실패로 끝나고, 그건 위 `QueryState`의 에러 화면이 맡는다.
 */
function BookDetailContent({ book }: { book: BookDetail }) {
  return (
    <article className="mx-auto flex w-full max-w-3xl flex-col gap-12 px-4 py-6 md:px-12 md:py-10">
      <BookOverview book={book}>
        {/* 경로에는 ISBN-10이나 하이픈이 섞일 수 있어, 응답의 정규화된 값을 넘긴다. */}
        <MyBookShelfStatus isbn={book.isbn} />
      </BookOverview>
      <BookInfoSection book={book} />
    </article>
  );
}

function BookDetailSkeleton() {
  return (
    <div
      aria-busy
      aria-label="책 정보를 불러오는 중"
      className="mx-auto flex w-full max-w-3xl flex-col gap-12 px-4 py-6 md:px-12 md:py-10"
    >
      <BookOverviewSkeleton>
        <Skeleton className="h-18 w-full" />
      </BookOverviewSkeleton>
      <BookInfoSectionSkeleton />
    </div>
  );
}
