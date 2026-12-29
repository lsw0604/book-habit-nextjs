"use client";

import { PencilIcon, PlusIcon, QuoteIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";

import type { MyBookDetail } from "@/entities/my-book";
import { QuoteList, useFetchQuotes, type Quote } from "@/entities/quote";
import { DeleteQuoteDialog } from "@/features/delete-quote";
import { SaveQuoteForm } from "@/features/save-quote";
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

interface MyBookQuotesProps {
  myBook: Pick<MyBookDetail, "id" | "currentPage" | "totalPage">;
}

interface EditorState {
  isOpen: boolean;
  /** 있으면 수정, 없으면 추가. */
  quote?: Quote;
}

/** 책 한 권의 인용구. 목록에 추가·수정·삭제를 조합한다. */
export function MyBookQuotes({ myBook }: MyBookQuotesProps) {
  const { data: quotes, error, isPending, refetch } = useFetchQuotes(myBook.id);

  const [editor, setEditor] = useState<EditorState>({ isOpen: false });
  const [deletingQuote, setDeletingQuote] = useState<Quote | null>(null);

  // `quote`는 남겨 둔다. 함께 비우면 창이 사라지는 동안 수정 폼이 빈 추가 폼으로 바뀌어 보인다.
  const closeEditor = () => setEditor((prev) => ({ ...prev, isOpen: false }));

  return (
    <Section
      title="인용구"
      action={
        <Button
          variant="ghost"
          size="sm"
          className="-mr-3"
          onClick={() => setEditor({ isOpen: true })}
        >
          <PlusIcon />
          인용구 추가
        </Button>
      }
    >
      <QueryState
        isPending={isPending}
        // 다시 불러오기만 실패하면 보던 인용구를 계속 보여준다.
        isError={!quotes}
        error={error}
        onRetry={refetch}
        errorTitle="인용구를 불러오지 못했어요"
        skeleton={<MyBookQuotesSkeleton />}
      >
        {quotes && quotes.length > 0 ? (
          <QuoteList
            quotes={quotes}
            renderActions={(quote) => (
              <QuoteActions
                quote={quote}
                onEdit={() => setEditor({ isOpen: true, quote })}
                onDelete={() => setDeletingQuote(quote)}
              />
            )}
          />
        ) : (
          <EmptyState
            compact
            icon={QuoteIcon}
            title="아직 남긴 인용구가 없어요"
          />
        )}
      </QueryState>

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
              {editor.quote ? "인용구 수정" : "인용구 추가"}
            </DialogTitle>
          </DialogHeader>
          <SaveQuoteForm
            key={editor.quote?.id ?? "new"}
            myBook={myBook}
            quote={editor.quote}
            onSaved={closeEditor}
            onCancel={closeEditor}
          />
        </DialogContent>
      </Dialog>

      <DeleteQuoteDialog
        quote={deletingQuote}
        onCancel={() => setDeletingQuote(null)}
        onDeleted={() => setDeletingQuote(null)}
      />
    </Section>
  );
}

/** 누르는 영역은 44px로 두고, 위아래를 당겨 아이콘을 첫 줄에 맞춘다. */
const actionClassName = "-my-2.5 text-muted-foreground";

function QuoteActions({
  quote,
  onEdit,
  onDelete,
}: {
  quote: Quote;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const name = `${quote.page}쪽 인용구`;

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

function MyBookQuotesSkeleton() {
  return (
    <div
      aria-busy
      aria-label="인용구를 불러오는 중"
      className="flex flex-col gap-8 py-4"
    >
      {[0, 1].map((key) => (
        <div key={key} className="flex flex-col gap-2">
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-4 w-12" />
        </div>
      ))}
    </div>
  );
}
