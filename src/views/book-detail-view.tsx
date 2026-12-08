"use client";

import {
  BookOverview,
  BookOverviewSkeleton,
  useFetchBookDetail,
  type BookDetail,
} from "@/entities/book";
import { QueryState } from "@/shared/ui";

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
