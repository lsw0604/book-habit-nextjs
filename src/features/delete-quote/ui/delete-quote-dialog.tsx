"use client";

import { useRef } from "react";

import type { Quote } from "@/entities/quote";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  FieldError,
} from "@/shared/ui";

import { useDeleteQuote } from "../hooks";

interface DeleteQuoteDialogProps {
  /** 지울 인용구. `null`이면 창이 닫힌 상태다. */
  quote: Quote | null;
  onCancel: () => void;
  onDeleted: () => void;
}

/** 인용구 삭제 확인 창. 옮겨 적은 문장은 되살릴 수 없어 매번 확인한다. */
export function DeleteQuoteDialog({
  quote,
  onCancel,
  onDeleted,
}: DeleteQuoteDialogProps) {
  const { mutateAsync, isPending, error, reset } = useDeleteQuote();
  // 버튼이 꺼지기 전에 연달아 누르면 이미 지운 인용구를 또 지워 404가 난다.
  const isDeletingRef = useRef(false);

  const remove = async () => {
    if (!quote || isDeletingRef.current) return;
    isDeletingRef.current = true;

    try {
      await mutateAsync({ id: quote.id, myBookId: quote.myBookId });
    } catch {
      // 문구는 아래에서 뮤테이션의 `error`로 그린다. 창은 열어 둔다.
      return;
    } finally {
      isDeletingRef.current = false;
    }

    onDeleted();
  };

  const cancel = () => {
    // 다른 인용구로 다시 열었을 때 이전 오류가 남아 보이지 않게 한다.
    reset();
    onCancel();
  };

  return (
    <AlertDialog
      open={quote !== null}
      onOpenChange={(open) => {
        // 지우는 중에 닫히면 실패해도 안내를 볼 수 없다.
        if (!open && !isPending) cancel();
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>이 인용구를 삭제할까요?</AlertDialogTitle>
          <AlertDialogDescription>
            {quote ? (
              <span className="line-clamp-2 wrap-break-word text-foreground">
                {quote.content}
              </span>
            ) : null}
            되돌릴 수 없어요.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {error && !error.isCanceled && (
          <FieldError className="whitespace-pre-line">
            {error.userMessage}
          </FieldError>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>취소</AlertDialogCancel>
          <AlertDialogAction onClick={remove} disabled={isPending}>
            {isPending ? "삭제 중…" : "삭제"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
