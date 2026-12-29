"use client";

import Link from "next/link";

import {
  BookInfoSection,
  BookInfoSectionSkeleton,
  BookOverview,
  BookOverviewSkeleton,
} from "@/entities/book";
import { useFetchBookNote } from "@/entities/book-note";
import {
  MY_BOOK_STATUS,
  MyBookStatusBadge,
  useFetchMyBookDetail,
  type MyBookDetail,
} from "@/entities/my-book";
import { useFetchQuotes } from "@/entities/quote";
import { useFetchReadingLogsInRange } from "@/entities/reading-log";
import { RateMyBook } from "@/features/update-my-book";
import {
  DescriptionList,
  DetailLayout,
  Progress,
  QueryState,
  Section,
  Skeleton,
} from "@/shared/ui";
import { MyBookNote } from "@/widgets/my-book-note";
import { MyBookPages } from "@/widgets/my-book-pages";
import { MyBookTags } from "@/widgets/my-book-tags";

interface MyBookDetailViewProps {
  myBookId: number;
}

/**
 * 서재 항목 상세. 쌓인 글을 다시 읽는 화면이라 본문에는 노트와 기록·인용구를, 레일에는
 * 그걸 돕는 정보를 둔다.
 * 책 머리와 책 정보는 검색 상세와 같은 부품이다.
 */
export function MyBookDetailView({ myBookId }: MyBookDetailViewProps) {
  const {
    data: myBook,
    error,
    isPending,
    refetch,
  } = useFetchMyBookDetail(myBookId);

  return (
    <QueryState
      isPending={isPending}
      // 다시 불러오기만 실패하면 보던 화면을 남긴다. 오류로 바꾸면 쓰던 노트가 사라진다.
      isError={!myBook}
      error={error}
      onRetry={refetch}
      errorTitle="서재 정보를 불러오지 못했어요"
      skeleton={<MyBookDetailSkeleton />}
    >
      {myBook ? <MyBookDetailContent myBook={myBook} /> : null}
    </QueryState>
  );
}

/**
 * 쌓인 글이 하나도 없는지. 받는 중이거나 실패했으면 아직 모르므로 `false`다. 아래 구역들과
 * 같은 조회라 요청이 늘지 않는다.
 */
const useHasNoWriting = (myBookId: number): boolean => {
  const { data: note } = useFetchBookNote(myBookId);
  const { data: logs } = useFetchReadingLogsInRange({ myBookId });
  const { data: quotes } = useFetchQuotes(myBookId);

  return note === null && logs?.length === 0 && quotes?.length === 0;
};

function MyBookDetailContent({ myBook }: { myBook: MyBookDetail }) {
  const hasNoWriting = useHasNoWriting(myBook.id);
  // 진행률과 서지 표의 쪽수가 어긋나지 않게, 직접 입력한 쪽수를 우선한 값을 넘긴다.
  const book = { ...myBook.book, totalPage: myBook.totalPage };

  // 읽을 글이 없으면 노트보다 기록 안내를 먼저 보인다. `key`로 자리만 바꿔야 그 사이에 쓰던
  // 노트가 지워지지 않는다.
  const note = <MyBookNote key="note" myBookId={myBook.id} />;
  const pages = <MyBookPages key="pages" myBook={myBook} />;

  return (
    <article>
      <DetailLayout
        rail={
          <>
            <Section title="읽기 정보" className="gap-2">
              <MyBookRecordTable myBook={myBook} />
            </Section>
            <Section title="태그">
              <MyBookTags myBookId={myBook.id} />
            </Section>
            <BookInfoSection book={book} />
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <Breadcrumb title={book.title} />
          <BookOverview book={book}>
            <MyBookProgress myBook={myBook} />
            <RateMyBook myBook={myBook} />
          </BookOverview>
        </div>

        {hasNoWriting ? [pages, note] : [note, pages]}
      </DetailLayout>
    </article>
  );
}

function Breadcrumb({ title }: { title: string }) {
  return (
    <nav
      aria-label="현재 위치"
      className="flex min-w-0 gap-1.5 text-[0.8125rem] leading-normal text-muted-foreground"
    >
      <Link
        href="/library"
        className="shrink-0 rounded-xs outline-none hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring"
      >
        서재
      </Link>
      <span aria-hidden>/</span>
      <span aria-current="page" className="truncate text-foreground-variant">
        {title}
      </span>
    </nav>
  );
}

/**
 * 다 읽은 책은 진행률을 빼고 그 자리를 별점이 쓴다. 기록 없이 완독으로 바꾼 책은 현재 쪽이
 * 0이라, 진행률을 보이면 다 읽고도 0%로 나온다.
 */
function MyBookProgress({ myBook }: { myBook: MyBookDetail }) {
  const isRead = myBook.status === MY_BOOK_STATUS.READ;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.8125rem] leading-normal text-foreground-variant tabular-nums">
        <MyBookStatusBadge status={myBook.status} />
        {myBook.readCount > 1 ? <span>{myBook.readCount}회 완독</span> : null}
        {isRead ? (
          myBook.totalPage ? (
            <span>{myBook.totalPage}쪽</span>
          ) : null
        ) : (
          <span>
            {myBook.pageProgressLabel}
            {myBook.progress !== null ? ` · ${myBook.progress}%` : ""}
          </span>
        )}
      </div>

      {/* 총 쪽수를 모르면 바를 뺀다. 빈 바는 "0% 읽음"으로 읽힌다. */}
      {!isRead && myBook.progress !== null ? (
        <Progress
          value={myBook.progress}
          label={`${myBook.book.title} 읽기 진행률`}
          className="h-1.5"
        />
      ) : null}
    </div>
  );
}

/** 값이 없는 항목은 줄을 만들지 않는다. */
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

function MyBookDetailSkeleton() {
  return (
    <div aria-busy aria-label="서재 정보를 불러오는 중">
      <DetailLayout
        rail={
          <>
            <Skeleton className="h-36 w-full" />
            <BookInfoSectionSkeleton />
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <Skeleton className="h-5 w-48" />
          <BookOverviewSkeleton>
            <Skeleton className="h-7 w-full" />
          </BookOverviewSkeleton>
        </div>
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-24 w-full" />
      </DetailLayout>
    </div>
  );
}
