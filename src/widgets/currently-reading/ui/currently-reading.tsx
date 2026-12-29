"use client";

import { BookOpenIcon, PlusIcon, SearchIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import {
  MY_BOOK_STATUS,
  useFetchMyBooks,
  type MyBookSummary,
} from "@/entities/my-book";
import { SaveReadingLogForm } from "@/features/save-reading-log";
import { cn } from "@/shared/lib";
import {
  Button,
  buttonVariants,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  EmptyState,
  Progress,
  QueryState,
  Section,
  Skeleton,
  Thumbnail,
} from "@/shared/ui";

/** 읽는 중인 책이 없을 때 골라 시작할 수 있게 보이는 "읽고 싶은 책" 수. */
const MAX_CANDIDATES = 3;

/**
 * 지금 읽는 책. 서재까지 들어가지 않고 바로 기록할 수 있게 홈 맨 위에 둔다.
 *
 * 서재 전체를 한 번에 받아 나눈다. 서재 화면과 같은 조회라 캐시를 함께 쓴다. 서버가
 * 최근 읽은 순으로 주므로 첫 책이 마지막으로 읽은 책이다.
 */
export function CurrentlyReading() {
  const { data: books, error, isPending, refetch } = useFetchMyBooks();
  const [target, setTarget] = useState<MyBookSummary | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  const startLog = (book: MyBookSummary) => {
    setTarget(book);
    setIsOpen(true);
  };

  // `target`은 남겨 둔다. 함께 비우면 창이 사라지는 동안 폼이 먼저 없어진다.
  const closeLog = () => setIsOpen(false);

  return (
    <Section title="읽는 중" className="gap-4">
      <QueryState
        isPending={isPending}
        // 다시 불러오기만 실패했으면 보던 책을 계속 보여준다.
        isError={!books}
        error={error}
        onRetry={refetch}
        errorTitle="읽는 책을 불러오지 못했어요"
        skeleton={<CurrentlyReadingSkeleton />}
      >
        <CurrentlyReadingContent books={books ?? []} onStartLog={startLog} />
      </QueryState>

      <Dialog
        open={isOpen}
        onOpenChange={(open) => {
          if (!open) closeLog();
        }}
        disablePointerDismissal
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>독서 기록 추가</DialogTitle>
            <DialogDescription>{target?.title}</DialogDescription>
          </DialogHeader>
          {target ? (
            <SaveReadingLogForm
              key={target.id}
              myBook={target}
              onSaved={closeLog}
              onCancel={closeLog}
            />
          ) : null}
        </DialogContent>
      </Dialog>
    </Section>
  );
}

function CurrentlyReadingContent({
  books,
  onStartLog,
}: {
  books: readonly MyBookSummary[];
  onStartLog: (book: MyBookSummary) => void;
}) {
  const [current, ...others] = books.filter(
    ({ status }) => status === MY_BOOK_STATUS.CURRENTLY_READING,
  );

  if (current) {
    return (
      <div className="flex flex-col gap-2">
        <CurrentBook book={current} onStartLog={() => onStartLog(current)} />
        {others.length > 0 ? (
          <Link
            href="/library"
            className={cn(
              buttonVariants({ variant: "ghost", size: "sm" }),
              "min-h-11 self-start px-0 hover:bg-transparent hover:underline",
            )}
          >
            서재에서 읽는 중인 책 {others.length}권 더 보기
          </Link>
        ) : null}
      </div>
    );
  }

  const candidates = books
    .filter(({ status }) => status === MY_BOOK_STATUS.WANT_TO_READ)
    .slice(0, MAX_CANDIDATES);

  if (candidates.length > 0) {
    return (
      <div className="flex flex-col gap-2">
        <p className="text-sm leading-normal text-muted-foreground">
          담아 둔 책에서 골라 보세요. 첫 기록을 남기면 읽는 중으로 바뀌어요.
        </p>
        <ul className="divide-y divide-border">
          {candidates.map((book) => (
            <CandidateRow
              key={book.id}
              book={book}
              onStartLog={() => onStartLog(book)}
            />
          ))}
        </ul>
      </div>
    );
  }

  return (
    <EmptyState
      icon={BookOpenIcon}
      title="지금 읽는 책이 없어요"
      description="읽을 책을 찾아 서재에 담아 보세요."
    >
      <Link
        href="/search"
        className={cn(buttonVariants({ variant: "secondary", size: "sm" }))}
      >
        <SearchIcon />책 검색하러 가기
      </Link>
    </EmptyState>
  );
}

function CurrentBook({
  book,
  onStartLog,
}: {
  book: MyBookSummary;
  onStartLog: () => void;
}) {
  return (
    <div className="flex gap-4">
      <div className="aspect-5/7 w-24 shrink-0 self-start md:w-28">
        <Thumbnail
          src={book.thumbnail}
          alt={`${book.title} 표지`}
          sizes="112px"
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <h3 className="line-clamp-2 text-xl leading-[1.4] font-semibold text-title">
          <Link
            href={`/library/${book.id}`}
            className="rounded-[4px] outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
          >
            {book.title}
          </Link>
        </h3>

        {/* 총 쪽수를 모르면 바를 빼고 현재 쪽수만 남긴다(DESIGN.md Progress). */}
        {book.progress !== null ? (
          <Progress value={book.progress} label={`${book.title} 읽기 진행률`} />
        ) : null}
        <p className="tabular-nums text-xs text-muted-foreground">
          {book.totalPage !== null
            ? `${book.currentPage} / ${book.totalPage}쪽 · ${book.progress}%`
            : `${book.currentPage}쪽`}
        </p>

        <Button className="mt-auto self-start" onClick={onStartLog}>
          <PlusIcon />
          기록 추가
        </Button>
      </div>
    </div>
  );
}

function CandidateRow({
  book,
  onStartLog,
}: {
  book: MyBookSummary;
  onStartLog: () => void;
}) {
  return (
    <li className="flex items-center gap-4 py-3">
      <div className="aspect-5/7 w-10 shrink-0">
        <Thumbnail
          src={book.thumbnail}
          alt={`${book.title} 표지`}
          sizes="40px"
        />
      </div>
      <Link
        href={`/library/${book.id}`}
        className="line-clamp-2 min-w-0 flex-1 text-sm leading-normal font-semibold text-title hover:underline"
      >
        {book.title}
      </Link>
      <Button
        variant="secondary"
        size="sm"
        aria-label={`${book.title} 기록 추가`}
        onClick={onStartLog}
      >
        기록 추가
      </Button>
    </li>
  );
}

function CurrentlyReadingSkeleton() {
  return (
    <div aria-busy aria-label="읽는 책을 불러오는 중" className="flex gap-4">
      <Skeleton className="aspect-5/7 w-24 shrink-0 rounded-[4px] md:w-28" />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <Skeleton className="h-7 w-4/5" />
        <Skeleton className="h-4 w-32" />
        <Skeleton className="mt-auto h-11.5 w-32" />
      </div>
    </div>
  );
}
