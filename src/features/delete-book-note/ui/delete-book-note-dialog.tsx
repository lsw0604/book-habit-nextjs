"use client";

import { useRef } from "react";

import type { BookNote } from "@/entities/book-note";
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

import { useDeleteBookNote } from "../hooks";

interface DeleteBookNoteDialogProps {
  /** 지울 노트. `null`이면 창이 닫힌 상태다. */
  note: BookNote | null;
  onCancel: () => void;
  onDeleted: () => void;
}

/** 독서 노트 삭제 확인 창. */
export function DeleteBookNoteDialog({
  note,
  onCancel,
  onDeleted,
}: DeleteBookNoteDialogProps) {
  const { mutateAsync, isPending, error, reset } = useDeleteBookNote();
  // 버튼이 꺼지기 전에 연달아 누르면 이미 지운 노트를 또 지워 404가 난다.
  const isDeletingRef = useRef(false);

  const remove = async () => {
    if (!note || isDeletingRef.current) return;
    isDeletingRef.current = true;

    try {
      await mutateAsync(note.myBookId);
    } catch {
      // 문구는 아래에서 뮤테이션의 `error`로 그린다. 창은 열어 둔다.
      return;
    } finally {
      isDeletingRef.current = false;
    }

    onDeleted();
  };

  const cancel = () => {
    // 다시 열었을 때 이전 오류가 남아 보이지 않게 한다.
    reset();
    onCancel();
  };

  return (
    <AlertDialog
      open={note !== null}
      onOpenChange={(open) => {
        // 지우는 중에 닫히면 실패해도 안내를 볼 수 없다.
        if (!open && !isPending) cancel();
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>독서 노트를 삭제할까요?</AlertDialogTitle>
          <AlertDialogDescription>
            쓴 내용이 모두 삭제됩니다. 되돌릴 수 없어요.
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
