"use client";

import { useRef, useState } from "react";

import type { CustomBookNoteTemplate } from "@/entities/book-note";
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

import { useDeleteBookNoteTemplate } from "../hooks";

interface DeleteBookNoteTemplateDialogProps {
  /** 지울 기록법. `null`이면 창이 닫힌 상태다. */
  template: Pick<CustomBookNoteTemplate, "id" | "name"> | null;
  /** 지우면 노트 폼에 쓰던 글이 사라지는지. */
  hasUnsavedText: boolean;
  onCancel: () => void;
  onDeleted: () => void;
}

/** 내 기록법 삭제 확인 창. */
export function DeleteBookNoteTemplateDialog({
  template,
  hasUnsavedText,
  onCancel,
  onDeleted,
}: DeleteBookNoteTemplateDialogProps) {
  const { mutateAsync, isPending, error, reset } = useDeleteBookNoteTemplate();
  // 버튼이 꺼지기 전에 연달아 누르면 이미 지운 기록법을 또 지워 404가 난다.
  const isDeletingRef = useRef(false);

  // 창이 사라지는 동안에도 문구가 남도록 마지막으로 연 내용을 기억한다.
  const [shown, setShown] = useState({ template, hasUnsavedText });
  if (template && template !== shown.template) {
    setShown({ template, hasUnsavedText });
  }

  const remove = async () => {
    if (!template || isDeletingRef.current) return;
    isDeletingRef.current = true;

    try {
      await mutateAsync(template.id);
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
      open={template !== null}
      onOpenChange={(open) => {
        // 지우는 중에 닫히면 실패해도 안내를 볼 수 없다.
        if (!open && !isPending) cancel();
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {`'${shown.template?.name}' 기록법을 삭제할까요?`}
          </AlertDialogTitle>
          <AlertDialogDescription>
            이미 쓴 노트는 그대로 남아요. 새 노트에는 고를 수 없고, 되돌릴 수
            없어요.
            {shown.hasUnsavedText
              ? " 지금 쓰던 글은 아직 저장하지 않아 사라져요."
              : null}
          </AlertDialogDescription>
        </AlertDialogHeader>

        {error && !error.isCanceled && (
          <FieldError className="whitespace-pre-line">
            {error.statusCode === 404
              ? "이미 지운 기록법이에요."
              : error.userMessage}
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
