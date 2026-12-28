"use client";

import { AlertTriangleIcon, LibraryIcon, SearchIcon } from "lucide-react";

import { MyBookCard, useFetchMyBooks } from "@/entities/my-book";
import { Button, buttonVariants, EmptyState, Skeleton } from "@/shared/ui";
import { cn } from "@/shared/lib";
import Link from "next/link";

const SKELETON_CELLS = 8;

/**
 * 서재 목록 화면.
 *
 * 헤더를 고정하고 목록만 스크롤하는 뼈대는 검색 화면과 같다. `min-h-0`이 두 군데
 * 모두 필요한데, flex 자식의 `min-height` 기본값(`auto`)이 `h-full`을 이겨서
 * 없으면 목록이 길어질수록 앱 셸의 `main`까지 밀려난다.
 */
export function LibraryView() {
  const { data, error, isPending, isError, refetch } = useFetchMyBooks();

  return (
    <div className="flex h-full min-h-0 min-w-0 flex-col">
      <header className="shrink-0 border-b border-border p-4 md:p-6">
        <h1 className="text-[1.75rem] leading-tight font-bold tracking-[-0.01em] text-title md:text-[2rem]">
          나의 서재
        </h1>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <LibraryContent
          books={data}
          error={error}
          isPending={isPending}
          isError={isError}
          onRetry={refetch}
        />
      </div>
    </div>
  );
}

interface LibraryContentProps {
  books: ReturnType<typeof useFetchMyBooks>["data"];
  error: ReturnType<typeof useFetchMyBooks>["error"];
  isPending: boolean;
  isError: boolean;
  onRetry: () => void;
}

/** 상태 분기를 한곳에 모아 "이 화면이 가질 수 있는 상태 전부"가 위에서 아래로 읽히게 한다. */
function LibraryContent({
  books,
  error,
  isPending,
  isError,
  onRetry,
}: LibraryContentProps) {
  if (isPending) {
    return (
      <ul
        aria-busy
        aria-label="서재를 불러오는 중"
        className="grid grid-cols-2 gap-4 p-4 sm:grid-cols-3 md:p-6 lg:grid-cols-4"
      >
        {Array.from({ length: SKELETON_CELLS }).map((_, index) => (
          <li key={index} className="flex min-w-0 flex-col gap-2">
            <Skeleton className="aspect-5/7 w-full rounded-[4px]" />
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-5 w-20 rounded-full" />
          </li>
        ))}
      </ul>
    );
  }

  if (isError || !books) {
    return (
      <EmptyState
        variant="error"
        icon={AlertTriangleIcon}
        title="서재를 불러오지 못했어요"
        description={error?.userMessage ?? "잠시 후 다시 시도해 주세요."}
      >
        <Button variant="ghost" size="sm" onClick={onRetry}>
          다시 시도
        </Button>
      </EmptyState>
    );
  }

  if (books.length === 0) {
    return (
      <EmptyState
        icon={LibraryIcon}
        title="아직 담은 책이 없어요"
        description="읽고 싶은 책을 검색해 서재에 추가해 보세요."
      >
        {/* 빈 화면의 액션은 권유지 요구가 아니라서 ghost다(DESIGN.md ④ EmptyState). */}
        <Link
          href="/search"
          className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
        >
          <SearchIcon />책 검색하러 가기
        </Link>
      </EmptyState>
    );
  }

  return (
    /*
     * 표지 한 칸이 대략 150~200px가 되도록 잡은 열 수다. DESIGN.md ⑧의 카드 그리드
     * (1/2/3열)를 그대로 쓰지 않는 이유는 그 규정이 대시보드 위젯처럼 폭이 넓은
     * 카드를 상정하기 때문이다 — 표지를 모바일에서 1열로 두면 한 권이 화면을 채운다.
     */
    <ul className="grid grid-cols-2 gap-4 p-4 sm:grid-cols-3 md:p-6 lg:grid-cols-4">
      {books.map((myBook) => (
        <li key={myBook.id} className="min-w-0">
          <Link
            href={`/library/${myBook.id}`}
            className="block rounded-lg transition-opacity hover:opacity-80 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
          >
            <MyBookCard myBook={myBook} />
          </Link>
        </li>
      ))}
    </ul>
  );
}
