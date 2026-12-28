"use client";

import { BookOpenIcon, PencilIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";

import type { MyBookDetail } from "@/entities/my-book";
import {
  ReadingLogTimeline,
  useFetchReadingLogPages,
  type ReadingLogSummary,
} from "@/entities/reading-log";
import { DeleteReadingLogDialog } from "@/features/delete-reading-log";
import { SaveReadingLogForm } from "@/features/save-reading-log";
import { formatDate } from "@/shared/lib";
import {
  Button,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  EmptyState,
  FieldError,
  QueryState,
  Skeleton,
} from "@/shared/ui";

interface MyBookReadingLogsProps {
  myBook: Pick<MyBookDetail, "id" | "currentPage" | "totalPage">;
}

interface EditorState {
  isOpen: boolean;
  /** 있으면 수정, 없으면 추가. */
  log?: ReadingLogSummary;
}

/** 책 한 권의 독서 기록. 타임라인에 추가·수정·삭제를 조합한다. */
export function MyBookReadingLogs({ myBook }: MyBookReadingLogsProps) {
  const {
    data,
    error,
    isPending,
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useFetchReadingLogPages({ myBookId: myBook.id });

  const [editor, setEditor] = useState<EditorState>({ isOpen: false });
  const [deletingLog, setDeletingLog] = useState<ReadingLogSummary | null>(
    null,
  );

  // `log`는 남겨 둔다. 함께 비우면 창이 사라지는 동안 수정 폼이 빈 추가 폼으로 바뀌어 보인다.
  const closeEditor = () => setEditor((prev) => ({ ...prev, isOpen: false }));

  return (
    <div className="flex flex-col gap-4">
      <Button
        variant="outline"
        size="sm"
        className="self-end"
        onClick={() => setEditor({ isOpen: true })}
      >
        <PlusIcon />
        기록 추가
      </Button>

      <QueryState
        isPending={isPending}
        // "더 보기"만 실패해도 쿼리 전체가 오류가 된다. 이미 받은 기록은 계속 보여준다.
        isError={!data}
        error={error}
        onRetry={refetch}
        errorTitle="독서 기록을 불러오지 못했어요"
        skeleton={<MyBookReadingLogsSkeleton />}
      >
        {data && data.items.length > 0 ? (
          <ReadingLogTimeline
            logs={data.items}
            showBook={false}
            renderActions={(log) => (
              <ReadingLogActions
                log={log}
                onEdit={() => setEditor({ isOpen: true, log })}
                onDelete={() => setDeletingLog(log)}
              />
            )}
          />
        ) : (
          <EmptyState icon={BookOpenIcon} title="아직 독서 기록이 없어요" />
        )}
      </QueryState>

      {hasNextPage ? (
        <div className="flex flex-col items-center gap-2">
          {isFetchNextPageError && error ? (
            <FieldError className="text-center whitespace-pre-line">
              {error.userMessage}
            </FieldError>
          ) : null}
          <Button
            variant="ghost"
            size="sm"
            disabled={isFetchingNextPage}
            onClick={() => fetchNextPage()}
          >
            {isFetchingNextPage ? "불러오는 중…" : "더 보기"}
          </Button>
        </div>
      ) : null}

      <Dialog
        open={editor.isOpen}
        onOpenChange={(open) => {
          if (!open) closeEditor();
        }}
        disablePointerDismissal
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editor.log ? "독서 기록 수정" : "독서 기록 추가"}
            </DialogTitle>
          </DialogHeader>
          <SaveReadingLogForm
            key={editor.log?.id ?? "new"}
            myBook={myBook}
            log={editor.log}
            onSaved={closeEditor}
            onCancel={closeEditor}
          />
        </DialogContent>
      </Dialog>

      <DeleteReadingLogDialog
        log={deletingLog}
        onCancel={() => setDeletingLog(null)}
        onDeleted={() => setDeletingLog(null)}
      />
    </div>
  );
}

/** 누르는 영역은 44px로 두고, 위아래를 당겨 아이콘을 시각 줄에 맞춘다. */
const actionClassName = "-my-3 text-muted-foreground";

function ReadingLogActions({
  log,
  onEdit,
  onDelete,
}: {
  log: ReadingLogSummary;
  onEdit: () => void;
  onDelete: () => void;
}) {
  // 같은 날 기록이 여럿일 수 있어 시각까지 읽어 준다.
  const name = `${formatDate(log.date, "monthDay")} ${log.timeRangeLabel} 기록`;

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        className={actionClassName}
        aria-label={`${name} 수정`}
        onClick={onEdit}
      >
        <PencilIcon />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className={actionClassName}
        aria-label={`${name} 삭제`}
        onClick={onDelete}
      >
        <Trash2Icon />
      </Button>
    </>
  );
}

function MyBookReadingLogsSkeleton() {
  return (
    <div
      aria-busy
      aria-label="독서 기록을 불러오는 중"
      className="flex flex-col gap-6"
    >
      {[0, 1].map((key) => (
        <div key={key} className="flex flex-col gap-3">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-11 w-full" />
        </div>
      ))}
    </div>
  );
}
