"use client";

import type { MyBookDetail } from "@/entities/my-book";
import type { APIError } from "@/shared/api";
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

import { getMyBookDeletionLoss } from "../lib";

interface DeleteMyBookDialogProps {
  /** 확인 대상. `null`이면 창이 닫힌 상태다. */
  myBook: MyBookDetail | null;
  /** 붙인 태그 수. 아직 모르면 `undefined`다. */
  tagCount: number | undefined;
  onConfirm: () => void;
  onCancel: () => void;
  isPending?: boolean;
  /** 빼지 못한 이유. 창을 열어 둔 채 보여준다. */
  error?: APIError | null;
}

/**
 * 서재에서 빼기 확인 창.
 *
 * **잃을 게 있을 때만 뜬다.** 그 판정(`getMyBookDeletionLoss`)은 호출부가 하고
 * 여기는 띄우기로 결정된 뒤만 담당한다 — 판정을 이 안에서 하면 "창을 열었는데
 * 곧바로 스스로 닫고 삭제"하는 이펙트가 필요해지고, StrictMode에서 두 번 실행될
 * 위험이 생긴다.
 *
 * 뮤테이션도 호출부가 쥔다. 확인 없이 바로 지우는 경로와 같은 뮤테이션을 써야
 * `isPending`이 한 벌로 관리된다.
 */
export function DeleteMyBookDialog({
  myBook,
  tagCount,
  onConfirm,
  onCancel,
  isPending,
  error,
}: DeleteMyBookDialogProps) {
  const loss = myBook ? getMyBookDeletionLoss(myBook, tagCount) : null;

  return (
    <AlertDialog
      open={myBook !== null}
      onOpenChange={(open) => {
        // 빼는 중에 닫히면 실패해도 안내를 볼 수 없다.
        if (!open && !isPending) onCancel();
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>서재에서 뺄까요?</AlertDialogTitle>
          <AlertDialogDescription>
            {/* "가/이"는 끝말(4점·진행)에 따라 달라져 어디에나 맞는 "도"를 쓴다. */}
            {loss
              ? `${loss}도 함께 삭제됩니다. 되돌릴 수 없어요.`
              : "되돌릴 수 없어요."}
          </AlertDialogDescription>
        </AlertDialogHeader>

        {error && !error.isCanceled && (
          <FieldError className="whitespace-pre-line">
            {error.userMessage}
          </FieldError>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>취소</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm} disabled={isPending}>
            {isPending ? "빼는 중…" : "서재에서 빼기"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
