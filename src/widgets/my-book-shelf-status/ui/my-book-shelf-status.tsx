"use client";

import {
  BookmarkCheckIcon,
  BookmarkPlusIcon,
  RotateCcwIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState, type ReactNode } from "react";

import { useFetchBookNote } from "@/entities/book-note";
import { useFetchMyBookByIsbn, type MyBookDetail } from "@/entities/my-book";
import { useFetchMyBookTags } from "@/entities/my-book-tag";
import { useFetchQuotes } from "@/entities/quote";
import { useCachedSession } from "@/entities/user";
import { AddMyBookActions } from "@/features/add-my-book";
import {
  DeleteMyBookDialog,
  getMyBookDeletionLoss,
  type MyBookExtras,
  useDeleteMyBook,
} from "@/features/delete-my-book";
import { UpdateMyBookActions } from "@/features/update-my-book";
import { cn } from "@/shared/lib";
import { Button, buttonVariants, FieldError, Skeleton } from "@/shared/ui";

interface MyBookShelfStatusProps {
  isbn: string;
}

export function MyBookShelfStatus({ isbn }: MyBookShelfStatusProps) {
  const { isAuthenticated } = useCachedSession();

  if (!isAuthenticated) return <SignedOutNotice />;

  return <ShelfStatusForMember isbn={isbn} />;
}

function ShelfStatusShell({
  notice,
  action,
  children,
}: {
  notice: ReactNode;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {notice}
        {action}
      </div>
      {children}
    </div>
  );
}

function ShelfNotice({
  icon: Icon,
  children,
  muted,
}: {
  icon: typeof BookmarkCheckIcon;
  children: ReactNode;
  muted?: boolean;
}) {
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <Icon
        size={16}
        strokeWidth={2}
        className={cn(
          "shrink-0",
          muted ? "text-muted-foreground" : "text-primary",
        )}
        aria-hidden
      />
      <span
        className={cn(
          "text-sm leading-normal",
          muted ? "text-muted-foreground" : "font-medium text-foreground",
        )}
      >
        {children}
      </span>
    </div>
  );
}

function SignedOutNotice() {
  /*
   * 로그인 후 돌아올 곳. `useSearchParams`를 쓰지 않는 이유는 그것이 가장 가까운
   * Suspense 경계까지를 클라이언트 렌더링으로 떨어뜨리기 때문이다
   * (`app/_providers/auth-provider`가 같은 이유로 `window.location`을 쓴다).
   * 쿼리스트링은 버려지지만 이 화면의 쿼리는 목록 패널의 검색어라 되돌릴 필요가 없다.
   */
  const pathname = usePathname();

  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <p className="text-sm text-muted-foreground">
        로그인하면 이 책을 서재에 담을 수 있어요.
      </p>
      <Link
        href={`/login?redirectTo=${encodeURIComponent(pathname)}`}
        className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
      >
        로그인
      </Link>
    </div>
  );
}

function ShelfStatusForMember({ isbn }: MyBookShelfStatusProps) {
  const {
    data: myBook,
    isPending,
    isError,
    refetch,
  } = useFetchMyBookByIsbn(isbn);
  // 뺄 때 함께 사라질 것을 알리려고 미리 받아 둔다. 서재에 없으면 NaN이라 조회하지 않는다.
  const myBookId = myBook?.id ?? NaN;
  const { data: tags } = useFetchMyBookTags(myBookId);
  const { data: quotes } = useFetchQuotes(myBookId);
  const { data: note } = useFetchBookNote(myBookId);
  const extras: MyBookExtras = {
    tagCount: tags?.length,
    quoteCount: quotes?.length,
    // `null`은 아직 안 쓴 것이고 `undefined`는 아직 모르는 것이다.
    hasNote: note === undefined ? undefined : note !== null,
  };

  const [pendingDelete, setPendingDelete] = useState<MyBookDetail | null>(null);
  const {
    mutateAsync: deleteMyBook,
    isPending: isDeleting,
    error: deleteError,
    reset: resetDelete,
  } = useDeleteMyBook();
  // 버튼이 꺼지기 전에 연달아 누르면 이미 뺀 책을 또 지워 404가 난다.
  const isDeletingRef = useRef(false);

  const remove = async (target: MyBookDetail) => {
    if (isDeletingRef.current) return;
    isDeletingRef.current = true;

    try {
      await deleteMyBook(target.id);
      setPendingDelete(null);
    } catch {
      // 문구는 아래에서 뮤테이션의 `error`로 그린다. 확인 창은 열어 둔다.
    } finally {
      isDeletingRef.current = false;
    }
  };

  const requestDelete = (target: MyBookDetail) => {
    if (getMyBookDeletionLoss(target, extras) === null) {
      remove(target);
      return;
    }

    // 확인 없이 빼다가 실패한 안내가 새로 연 창에 남아 보이지 않게 한다.
    resetDelete();
    setPendingDelete(target);
  };

  const cancelDelete = () => {
    resetDelete();
    setPendingDelete(null);
  };

  if (isPending) return <ShelfStatusSkeleton />;

  if (isError) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground">
          서재에 있는 책인지 확인하지 못했어요.
        </p>
        <Button variant="ghost" size="sm" onClick={() => refetch()}>
          <RotateCcwIcon />
          다시 시도
        </Button>
      </div>
    );
  }

  if (myBook === null) {
    return (
      <ShelfStatusShell
        notice={
          <ShelfNotice icon={BookmarkPlusIcon} muted>
            아직 서재에 없어요
          </ShelfNotice>
        }
      >
        <AddMyBookActions isbn={isbn} />
      </ShelfStatusShell>
    );
  }

  return (
    <>
      <ShelfStatusShell
        notice={
          /*
           * 상태 배지를 두지 않는다. 바로 아래 3버튼 그리드에서 현재 상태가
           * 채워진 칸 + 라벨로 이미 드러나고, 배지("완독")와 버튼("읽었어요")은
           * 어휘까지 달라 나란히 두면 같은 상태를 두 단어로 말하게 된다.
           */
          <ShelfNotice icon={BookmarkCheckIcon}>내 서재에 있어요</ShelfNotice>
        }
        action={
          <Link
            href={`/library/${myBook.id}`}
            className={cn(
              buttonVariants({ variant: "link", size: "sm" }),
              "px-0",
            )}
          >
            서재에서 보기
          </Link>
        }
      >
        <UpdateMyBookActions
          myBook={myBook}
          onRequestDelete={() => requestDelete(myBook)}
          disabled={isDeleting}
        />
        {/* 확인 창이 떠 있으면 그 안에서 안내한다. */}
        {deleteError && !deleteError.isCanceled && pendingDelete === null && (
          <FieldError className="whitespace-pre-line">
            {deleteError.userMessage}
          </FieldError>
        )}
      </ShelfStatusShell>

      <DeleteMyBookDialog
        myBook={pendingDelete}
        extras={extras}
        isPending={isDeleting}
        error={deleteError}
        onCancel={cancelDelete}
        onConfirm={() => pendingDelete && remove(pendingDelete)}
      />
    </>
  );
}

/** 실물과 같은 태그·같은 여백을 쓴다(DESIGN.md ⑦). h-17(68px)은 MyBookButton의 실제 높이다. */
function ShelfStatusSkeleton() {
  return (
    <div
      aria-busy
      aria-label="서재 정보를 불러오는 중"
      className="flex flex-col gap-2"
    >
      <Skeleton className="h-5 w-40" />
      <div className="grid w-full grid-cols-3 gap-2">
        <Skeleton className="h-17 rounded-xl" />
        <Skeleton className="h-17 rounded-xl" />
        <Skeleton className="h-17 rounded-xl" />
      </div>
    </div>
  );
}
