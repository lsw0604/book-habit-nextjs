"use client";

import { useRef } from "react";

import type { ReadingLogSummary } from "@/entities/reading-log";
import { formatDate } from "@/shared/lib";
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

import { useDeleteReadingLog } from "../hooks";

interface DeleteReadingLogDialogProps {
  /** 지울 기록. `null`이면 창이 닫힌 상태다. */
  log: ReadingLogSummary | null;
  onCancel: () => void;
  onDeleted: () => void;
}

/** 독서 기록 삭제 확인 창. 기록에는 항상 잃을 내용이 있어 매번 확인한다. */
export function DeleteReadingLogDialog({
  log,
  onCancel,
  onDeleted,
}: DeleteReadingLogDialogProps) {
  const { mutateAsync, isPending, error, reset } = useDeleteReadingLog();
  // 버튼이 꺼지기 전에 연달아 누르면 이미 지운 기록을 또 지워 404가 난다.
  const isDeletingRef = useRef(false);

  const remove = async () => {
    if (!log || isDeletingRef.current) return;
    isDeletingRef.current = true;

    try {
      await mutateAsync({ id: log.id, myBookId: log.myBookId });
    } catch {
      // 문구는 아래에서 뮤테이션의 `error`로 그린다. 창은 열어 둔다.
      return;
    } finally {
      isDeletingRef.current = false;
    }

    onDeleted();
  };

  const cancel = () => {
    // 다른 기록으로 다시 열었을 때 이전 오류가 남아 보이지 않게 한다.
    reset();
    onCancel();
  };

  return (
    <AlertDialog
      open={log !== null}
      onOpenChange={(open) => {
        // 지우는 중에 닫히면 실패해도 안내를 볼 수 없다.
        if (!open && !isPending) cancel();
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>이 기록을 삭제할까요?</AlertDialogTitle>
          <AlertDialogDescription>
            {log ? `${formatDate(log.date, "monthDay")} 기록이 삭제되고 ` : ""}
            책의 진행 쪽수가 다시 계산됩니다. 되돌릴 수 없어요.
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
