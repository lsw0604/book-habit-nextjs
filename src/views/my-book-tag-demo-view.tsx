"use client";

import { LibraryIcon, LogInIcon, PlusIcon, TagIcon } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { useFetchMyBooks, type MyBookSummary } from "@/entities/my-book";
import {
  MyBookTagList,
  selectMyBookTagList,
  useFetchMyBookTags,
  type MyBookTagDTO,
} from "@/entities/my-book-tag";
import { useCachedSession } from "@/entities/user";
import { ManageMyBookTag } from "@/features/manage-my-book-tag";
import {
  Button,
  EmptyState,
  Label,
  QueryState,
  Separator,
  Skeleton,
  Switch,
} from "@/shared/ui";

/**
 * `entities/my-book-tag`의 UI를 눈으로 확인하는 쇼케이스 화면.
 *
 * 더미 데이터는 BE가 실제로 내려주는 DTO 모양으로 만들고, 화면에는 실제
 * 매퍼(`selectMyBookTagList`)를 거쳐 넘긴다 — `reading-goal-demo-view`와 같은 이유다.
 * 추가·제거 구역만 실제 API를 쓴다.
 */

const MY_BOOK_ID = 1;

function tagDTO(id: number, tagId: number, value: string): MyBookTagDTO {
  return {
    id,
    myBookId: MY_BOOK_ID,
    tag: { id: tagId, value },
    createdAt: `2026-09-${String(id).padStart(2, "0")}T09:00:00`,
  };
}

/** `GET /api/my-book-tag?myBookId=1`. BE가 붙인 순서(`createdAt` 오름차순)로 내려준다. */
const DUMMY_DATA: MyBookTagDTO[] = [
  tagDTO(1, 12, "자기계발"),
  tagDTO(2, 3, "심리학"),
  tagDTO(3, 40, "인간관계"),
  tagDTO(4, 7, "재독"),
];

/** 태그 값은 최대 30자(`CreateMyBookTagDto`의 `MaxLength(30)`)라 줄바꿈을 확인한다. */
const LONG_DUMMY_DATA: MyBookTagDTO[] = [
  tagDTO(1, 12, "자기계발"),
  tagDTO(2, 51, "올해가가기전에꼭다시읽고싶은책목록에넣어둘것"),
  tagDTO(3, 3, "심리학"),
  tagDTO(4, 52, "아들러"),
  tagDTO(5, 53, "철학"),
  tagDTO(6, 54, "대화체"),
  tagDTO(7, 55, "밑줄많이그은책"),
  tagDTO(8, 7, "재독"),
];

const TAGS = selectMyBookTagList(DUMMY_DATA);
const LONG_TAGS = selectMyBookTagList(LONG_DUMMY_DATA);

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-xl leading-[1.3] font-bold tracking-[-0.01em] text-title md:text-2xl">
          {title}
        </h2>
        <p className="text-sm leading-normal text-muted-foreground">
          {description}
        </p>
      </div>
      {children}
    </section>
  );
}

/** `activity-calendar-demo-view`와 같은 이유(앱에 아직 테마 토글이 없다)로 로컬로 둔다. */
function useDarkThemePreview(enabled: boolean) {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", enabled);

    return () => root.classList.remove("dark");
  }, [enabled]);
}

/**
 * 로그인한 사용자의 서재에서 첫 책의 태그를 실제로 고친다.
 *
 * 로그인 여부는 `useCachedSession`으로 먼저 가른다. 비로그인으로 서재를 조회하면
 * 401이 나고, 세션 만료로 처리되어 데모를 보던 사람이 로그인 화면으로 옮겨진다.
 */
function ManageTagsDemo() {
  const { isAuthenticated } = useCachedSession();

  if (!isAuthenticated) {
    return (
      <EmptyState
        icon={LogInIcon}
        title="로그인이 필요해요"
        description="로그인하면 서재의 첫 책에 태그를 붙여볼 수 있어요."
      />
    );
  }

  return <FirstBookTags />;
}

function FirstBookTags() {
  const { data: books, error, isPending, refetch } = useFetchMyBooks();
  const firstBook = books?.[0];

  return (
    <QueryState
      isPending={isPending}
      isError={!books}
      error={error}
      onRetry={refetch}
      errorTitle="서재를 불러오지 못했어요"
      skeleton={<ManageTagsSkeleton />}
    >
      {firstBook ? (
        <BookTags book={firstBook} />
      ) : (
        <EmptyState
          icon={LibraryIcon}
          title="아직 담은 책이 없어요"
          description="서재에 책을 담으면 태그를 붙여볼 수 있어요."
        />
      )}
    </QueryState>
  );
}

function BookTags({ book }: { book: Pick<MyBookSummary, "id" | "title"> }) {
  const {
    data: tags,
    error,
    isPending,
    refetch,
  } = useFetchMyBookTags(book.id);

  return (
    <QueryState
      isPending={isPending}
      isError={!tags}
      error={error}
      onRetry={refetch}
      errorTitle="태그를 불러오지 못했어요"
      skeleton={<ManageTagsSkeleton />}
    >
      <div className="flex flex-col gap-4">
        <h3 className="text-xl leading-[1.35] font-semibold text-title">
          {book.title}
        </h3>
        <ManageMyBookTag myBookId={book.id} tags={tags ?? []} />
      </div>
    </QueryState>
  );
}

function ManageTagsSkeleton() {
  return (
    <div
      aria-busy
      aria-label="태그를 불러오는 중"
      className="flex flex-col gap-4"
    >
      <Skeleton className="h-7 w-48" />
      <Skeleton className="h-5 w-64" />
      <Skeleton className="h-11 w-full" />
    </div>
  );
}

export function MyBookTagDemoView() {
  const [dark, setDark] = useState(false);
  useDarkThemePreview(dark);

  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-10 px-4 py-10 md:px-6">
      <header className="flex flex-col gap-4">
        <h1 className="text-[1.75rem] leading-tight font-bold tracking-[-0.01em] text-title md:text-[2rem]">
          MyBookTag UI
        </h1>
        <p className="text-base leading-[1.6] text-foreground">
          서재 항목 하나에 붙은 태그를 보여주는{" "}
          <code className="font-mono text-sm">MyBookTagList</code>를 더미
          데이터로 확인합니다. 배지(칩) 없이 아이콘과 텍스트로만 표시합니다.
        </p>
        <div className="flex items-center gap-2">
          <Switch id="dark-toggle" checked={dark} onCheckedChange={setDark} />
          <Label htmlFor="dark-toggle">다크 테마로 보기</Label>
        </div>
      </header>

      <Separator />

      <Section
        title="1. 태그 목록 (읽기 전용)"
        description="GET /api/my-book-tag?myBookId=1. 붙인 순서 그대로 나열합니다. 도서 상세의 제목 아래 메타 줄 같은 자리를 가정했습니다."
      >
        <div className="max-w-xl">
          <MyBookTagList tags={TAGS} />
        </div>
      </Section>

      <Section
        title="2. 태그 추가·제거 (실제 API)"
        description="내 서재의 첫 책을 불러와 ManageMyBookTag로 태그를 붙이고 뗍니다. 더미가 아니라 실제 데이터가 바뀝니다."
      >
        <div className="max-w-xl">
          <ManageTagsDemo />
        </div>
      </Section>

      <Section
        title="3. 많은 태그 · 긴 태그"
        description="태그 값은 최대 30자입니다. 좁은 폭에서 줄바꿈되고, 띄어쓰기 없는 긴 값도 영역을 넘치지 않아야 합니다."
      >
        <div className="max-w-xs rounded-xl border border-border p-4">
          <MyBookTagList tags={LONG_TAGS} />
        </div>
      </Section>

      <Section
        title="빈 상태"
        description="태그가 없을 때는 MyBookTagList가 아니라 호출부(view)가 EmptyState를 그립니다 — 다른 entity 목록과 같은 자리 분담입니다."
      >
        <div className="max-w-xl min-h-64">
          <EmptyState
            icon={TagIcon}
            title="아직 태그가 없어요"
            description="이 책을 나중에 찾기 쉽게 태그를 붙여보세요."
          >
            <Button variant="ghost" size="sm">
              <PlusIcon />
              태그 추가
            </Button>
          </EmptyState>
        </div>
      </Section>
    </div>
  );
}
