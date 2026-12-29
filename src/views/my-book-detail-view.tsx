"use client";

import { BookOverview, BookOverviewSkeleton } from "@/entities/book";
import {
  MyBookStatusBadge,
  useFetchMyBookDetail,
  type MyBookDetail,
} from "@/entities/my-book";
import {
  DescriptionList,
  Progress,
  QueryState,
  Section,
  Skeleton,
} from "@/shared/ui";
import { MyBookNote } from "@/widgets/my-book-note";
import { MyBookQuotes } from "@/widgets/my-book-quotes";
import { MyBookReadingLogs } from "@/widgets/my-book-reading-logs";
import { MyBookTags } from "@/widgets/my-book-tags";

interface MyBookDetailViewProps {
  myBookId: number;
}

/**
 * 서재 항목 상세.
 *
 * **책 부분은 검색 상세와 완전히 같다** — 같은 `BookOverview`를 쓴다. 같은 책을
 * 두 경로로 보는 것뿐인데 표지 크기나 서지 표 위치가 다르면 다른 데이터처럼
 * 읽히기 때문이다. 이 화면에만 있는 것은 헤더 슬롯의 상태·평점·진행률과,
 * 그 아래 붙는 태그·독서 기록·인용구·독서 노트 섹션뿐이다.
 */
export function MyBookDetailView({ myBookId }: MyBookDetailViewProps) {
  const {
    data: myBook,
    error,
    isPending,
    isError,
    refetch,
  } = useFetchMyBookDetail(myBookId);

  return (
    <QueryState
      isPending={isPending}
      isError={isError || !myBook}
      error={error}
      onRetry={refetch}
      errorTitle="서재 정보를 불러오지 못했어요"
      skeleton={<MyBookDetailSkeleton />}
    >
      {myBook ? <MyBookDetailContent myBook={myBook} /> : null}
    </QueryState>
  );
}

function MyBookDetailContent({ myBook }: { myBook: MyBookDetail }) {
  return (
    <article className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-4 md:p-6">
      {/* 진행률과 서지 표의 쪽수가 어긋나지 않게, 직접 입력한 쪽수를 우선한 값을 넘긴다. */}
      <BookOverview book={{ ...myBook.book, totalPage: myBook.totalPage }}>
        {/*
         * 검색 상세가 서재 담기 CTA를 두는 자리에 내 독서 상태가 온다. 저자·
         * 출판사를 제목 아래 한 줄로 또 쓰지 않는다 — 바로 아래 서지 표에 있고,
         * 검색 상세에는 없던 줄이라 두 화면이 어긋나는 원인이었다.
         */}
        <div className="flex flex-wrap items-center gap-2">
          <MyBookStatusBadge status={myBook.status} />
          {myBook.rating > 0 ? (
            <span className="font-mono text-sm text-muted-foreground">
              ★ {myBook.rating.toFixed(1)}
              <span className="sr-only"> 점 (5점 만점)</span>
            </span>
          ) : null}
          {myBook.readCount > 1 ? (
            <span className="text-sm text-muted-foreground">
              {myBook.readCount}회 완독
            </span>
          ) : null}
        </div>

        {/* 총 페이지를 모르면 바를 빼고 현재 쪽수만 남긴다(DESIGN.md ④ Progress). */}
        <div className="flex flex-col gap-1">
          {myBook.progress !== null ? (
            <Progress
              value={myBook.progress}
              label={`${myBook.book.title} 읽기 진행률`}
            />
          ) : null}
          <p className="font-mono text-xs text-muted-foreground">
            {myBook.pageProgressLabel}
            {myBook.progress !== null ? ` · ${myBook.progress}%` : ""}
          </p>
        </div>
      </BookOverview>

      {/*
       * 이 화면에만 있는 것들. 책 블록 뒤에 덧붙는 형태라 검색 상세와 위에서부터
       * 같은 순서로 겹쳐 보인다.
       */}
      <Section title="태그">
        <MyBookTags myBookId={myBook.id} />
      </Section>

      <Section title="독서 기록">
        <MyBookRecordTable myBook={myBook} />
        <MyBookReadingLogs myBook={myBook} />
      </Section>

      <Section title="인용구">
        <MyBookQuotes myBook={myBook} />
      </Section>

      <Section title="독서 노트">
        <MyBookNote myBookId={myBook.id} />
      </Section>
    </article>
  );
}

/**
 * 독서 기록 요약. 값이 없는 항목은 줄을 만들지 않는다 — "완료일: 정보 없음"은
 * 아직 다 읽지 않았다는 뜻이라 굳이 자리를 차지할 이유가 없다.
 */
function MyBookRecordTable({ myBook }: { myBook: MyBookDetail }) {
  const items = [
    myBook.startedAt ? { label: "시작일", value: myBook.startedAt } : null,
    myBook.finishedAt ? { label: "완료일", value: myBook.finishedAt } : null,
    myBook.lastReadAt
      ? { label: "마지막 읽은 날", value: myBook.lastReadAt }
      : null,
    { label: "독서 기록", value: `${myBook.counts.readingLog}개` },
  ].filter((item) => item !== null);

  return <DescriptionList items={items} />;
}

/** 실물과 같은 태그·같은 여백을 쓴다(DESIGN.md ⑦). */
function MyBookDetailSkeleton() {
  return (
    <div
      aria-busy
      aria-label="서재 정보를 불러오는 중"
      className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-4 md:p-6"
    >
      <BookOverviewSkeleton>
        {/* 상태·평점 줄 + 진행률 */}
        <Skeleton className="h-6 w-32 rounded-full" />
        <Skeleton className="h-4 w-full" />
      </BookOverviewSkeleton>

      <Skeleton className="h-7 w-16" />
      <Skeleton className="h-11.5 w-full" />
      <Skeleton className="h-7 w-24" />
      <Skeleton className="h-32 w-full rounded-xl" />
      <Skeleton className="h-7 w-20" />
      <Skeleton className="h-36 w-full rounded-xl" />
    </div>
  );
}
