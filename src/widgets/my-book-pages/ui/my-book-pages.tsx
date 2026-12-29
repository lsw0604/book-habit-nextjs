"use client";

import { BookOpenIcon, PlusIcon, RotateCcwIcon } from "lucide-react";
import { useState } from "react";

import type { MyBookDetail } from "@/entities/my-book";
import type { Quote } from "@/entities/quote";
import type { ReadingLogSummary } from "@/entities/reading-log";
import { DeleteQuoteDialog } from "@/features/delete-quote";
import { DeleteReadingLogDialog } from "@/features/delete-reading-log";
import { SaveQuoteForm } from "@/features/save-quote";
import { SaveReadingLogForm } from "@/features/save-reading-log";
import { useToday } from "@/shared/hooks";
import { cn } from "@/shared/lib";
import {
  Button,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  EmptyState,
  QueryState,
  Section,
  Skeleton,
} from "@/shared/ui";

import { useBookPages, type BookPages } from "../hooks";
import type { BookPageEntry } from "../lib";
import { BookPageItem } from "./book-page-item";

interface MyBookPagesProps {
  myBook: Pick<MyBookDetail, "id" | "currentPage" | "totalPage">;
}

/** 창에 띄울 폼. `log`나 `quote`가 있으면 수정, 없으면 추가다. */
type EditorTarget =
  { kind: "log"; log?: ReadingLogSummary } | { kind: "quote"; quote?: Quote };

/** 기록과 인용구의 `id`는 서로 다른 표의 번호라 겹친다. 종류를 함께 써야 구분된다. */
const entryKey = (entry: BookPageEntry): string =>
  entry.kind === "log" ? `log-${entry.log.id}` : `quote-${entry.quote.id}`;

/** 책 한 권에 쌓은 독서 기록과 인용구를 쪽 순서로 읽는다. 추가·수정·삭제를 조합한다. */
export function MyBookPages({ myBook }: MyBookPagesProps) {
  const pages = useBookPages(myBook.id);
  const today = useToday();

  const [isEditorOpen, setIsEditorOpen] = useState(false);
  // 창을 닫아도 남겨 둔다. 함께 비우면 창이 사라지는 동안 다른 폼으로 바뀌어 보인다.
  const [editorTarget, setEditorTarget] = useState<EditorTarget>({
    kind: "log",
  });
  const [deletingLog, setDeletingLog] = useState<ReadingLogSummary | null>(
    null,
  );
  const [deletingQuote, setDeletingQuote] = useState<Quote | null>(null);

  const openEditor = (target: EditorTarget) => {
    setEditorTarget(target);
    setIsEditorOpen(true);
  };
  const closeEditor = () => setIsEditorOpen(false);

  // 한쪽을 못 받았으면 정말 없는지 알 수 없다.
  const isEmpty =
    !pages.isPending &&
    !pages.isError &&
    pages.failedPart === null &&
    pages.entries.length === 0;

  return (
    <Section
      title="기록과 인용구"
      action={
        <div className="-mr-3 flex">
          {/* 비었을 때는 아래에서 큰 버튼으로 권한다. */}
          {isEmpty ? null : (
            <Button
              variant="ghost"
              size="sm"
              aria-label="기록 추가"
              onClick={() => openEditor({ kind: "log" })}
            >
              <PlusIcon />
              기록
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            aria-label="인용구 추가"
            onClick={() => openEditor({ kind: "quote" })}
          >
            <PlusIcon />
            인용구
          </Button>
        </div>
      }
    >
      <QueryState
        isPending={pages.isPending}
        isError={pages.isError}
        error={pages.error}
        onRetry={pages.retry}
        errorTitle="기록과 인용구를 불러오지 못했어요"
        skeleton={<MyBookPagesSkeleton />}
      >
        <MissingPart pages={pages} />

        {isEmpty ? (
          <EmptyState
            compact
            icon={BookOpenIcon}
            title="아직 남긴 기록이 없어요"
            description="읽은 만큼 적어 두면 쪽 순서대로 모여요."
          >
            <Button onClick={() => openEditor({ kind: "log" })}>
              <PlusIcon />
              기록 추가
            </Button>
          </EmptyState>
        ) : null}

        {pages.entries.length > 0 ? (
          <ol>
            {pages.entries.map((entry) => (
              <BookPageItem
                key={entryKey(entry)}
                entry={entry}
                today={today}
                onEdit={() => openEditor(entry)}
                onDelete={() =>
                  entry.kind === "log"
                    ? setDeletingLog(entry.log)
                    : setDeletingQuote(entry.quote)
                }
              />
            ))}
          </ol>
        ) : null}
      </QueryState>

      <Dialog
        open={isEditorOpen}
        onOpenChange={(open) => {
          if (!open) closeEditor();
        }}
        disablePointerDismissal
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{describeEditor(editorTarget)}</DialogTitle>
          </DialogHeader>
          {editorTarget.kind === "log" ? (
            <SaveReadingLogForm
              key={`log-${editorTarget.log?.id ?? "new"}`}
              myBook={myBook}
              log={editorTarget.log}
              onSaved={closeEditor}
              onCancel={closeEditor}
            />
          ) : (
            <SaveQuoteForm
              key={`quote-${editorTarget.quote?.id ?? "new"}`}
              myBook={myBook}
              quote={editorTarget.quote}
              onSaved={closeEditor}
              onCancel={closeEditor}
            />
          )}
        </DialogContent>
      </Dialog>

      <DeleteReadingLogDialog
        log={deletingLog}
        onCancel={() => setDeletingLog(null)}
        onDeleted={() => setDeletingLog(null)}
      />
      <DeleteQuoteDialog
        quote={deletingQuote}
        onCancel={() => setDeletingQuote(null)}
        onDeleted={() => setDeletingQuote(null)}
      />
    </Section>
  );
}

const describeEditor = (target: EditorTarget): string =>
  target.kind === "log"
    ? `독서 기록 ${target.log ? "수정" : "추가"}`
    : `인용구 ${target.quote ? "수정" : "추가"}`;

const MISSING_PART_MESSAGES = {
  "독서 기록": {
    failed: "독서 기록을 불러오지 못했어요.",
    retrying: "독서 기록을 다시 불러오는 중이에요.",
    remaining: "지금은 인용구만 보여요.",
  },
  인용구: {
    failed: "인용구를 불러오지 못했어요.",
    retrying: "인용구를 다시 불러오는 중이에요.",
    remaining: "지금은 기록만 보여요.",
  },
} as const;

/** 한쪽만 못 받았을 때. 일부가 빠진 줄 모르고 읽지 않게 목록 위에서 알린다. */
function MissingPart({ pages }: { pages: BookPages }) {
  if (pages.failedPart === null) return null;

  const { failed, retrying, remaining } =
    MISSING_PART_MESSAGES[pages.failedPart];
  const status = pages.isRetrying ? retrying : failed;

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <p
        // 다시 받는 중에도 실패했다고 알리면 재시도가 또 실패한 것으로 들린다.
        role={pages.isRetrying ? "status" : "alert"}
        className={cn(
          "text-sm leading-normal",
          pages.isRetrying ? "text-muted-foreground" : "text-destructive-text",
        )}
      >
        {pages.entries.length > 0 ? `${status} ${remaining}` : status}
      </p>
      <Button
        variant="secondary"
        size="sm"
        disabled={pages.isRetrying}
        onClick={pages.retry}
      >
        <RotateCcwIcon />
        {pages.isRetrying ? "불러오는 중…" : "다시 시도"}
      </Button>
    </div>
  );
}

function MyBookPagesSkeleton() {
  return (
    <div
      aria-busy
      aria-label="기록과 인용구를 불러오는 중"
      className="flex flex-col gap-6 py-2.5"
    >
      {[0, 1, 2].map((key) => (
        <div key={key} className="flex gap-4">
          <Skeleton className="h-5 w-12 shrink-0" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-5 w-48 max-w-full" />
            <Skeleton className="h-6 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}
