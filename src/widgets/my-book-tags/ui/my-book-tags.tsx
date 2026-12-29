"use client";

import { useFetchMyBookTags } from "@/entities/my-book-tag";
import { ManageMyBookTag } from "@/features/manage-my-book-tag";
import { QueryState, Skeleton } from "@/shared/ui";

interface MyBookTagsProps {
  myBookId: number;
}

/** 책 한 권의 태그. 불러온 목록에 추가·제거를 조합한다. */
export function MyBookTags({ myBookId }: MyBookTagsProps) {
  const {
    data: tags,
    error,
    isPending,
    refetch,
  } = useFetchMyBookTags(myBookId);

  return (
    <QueryState
      isPending={isPending}
      // 다시 불러오기만 실패하면 보던 태그를 계속 보여준다.
      isError={!tags}
      error={error}
      onRetry={refetch}
      errorTitle="태그를 불러오지 못했어요"
      skeleton={<MyBookTagsSkeleton />}
    >
      <ManageMyBookTag myBookId={myBookId} tags={tags ?? []} />
    </QueryState>
  );
}

/** 태그가 없는 책이 많아 목록 줄은 그리지 않는다. 라벨과 입력칸만 실물 높이에 맞춘다. */
function MyBookTagsSkeleton() {
  return (
    <div
      aria-busy
      aria-label="태그를 불러오는 중"
      className="flex flex-col gap-2"
    >
      <Skeleton className="h-3.5 w-16" />
      <Skeleton className="h-11.5 w-full" />
    </div>
  );
}
