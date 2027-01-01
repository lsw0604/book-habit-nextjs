"use client";

import { useRef } from "react";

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

import { useDeleteAccount } from "../hooks";

interface DeleteAccountDialogProps {
  open: boolean;
  userId: number;
  /** 서재의 책 수. 아직 모르거나 조회에 실패했으면 `null`이다. */
  bookCount: number | null;
  onCancel: () => void;
}

const describeLoss = (bookCount: number | null) => {
  if (bookCount === null) {
    return "서재의 책과 독서 기록, 독서 목표가 모두 함께 삭제돼요. 되돌릴 수 없어요.";
  }
  if (bookCount === 0) {
    return "서재에 담은 책은 없어요. 독서 목표가 있다면 함께 삭제되고, 되돌릴 수 없어요.";
  }
  return `서재의 책 ${bookCount}권과 독서 기록·독서 노트·인용구·태그, 독서 목표가 함께 삭제돼요. 되돌릴 수 없어요.`;
};

/**
 * 계정 삭제 확인 창. 성공을 알리는 콜백은 없다. 로그인 화면으로 옮기는 일은 `auth-provider`가 한다.
 */
export function DeleteAccountDialog({
  open,
  userId,
  bookCount,
  onCancel,
}: DeleteAccountDialogProps) {
  const { mutateAsync, isPending, isSuccess, error, reset } =
    useDeleteAccount();
  // 성공해도 로그인 화면이 새로 뜰 때까지 잠깐 남아 있으므로 계속 막아 둔다.
  const isDeleting = isPending || isSuccess;
  // 버튼이 꺼지기 전에 연달아 누른 두 번째 요청을 막는다.
  const isDeletingRef = useRef(false);

  const remove = async () => {
    if (isDeletingRef.current) return;
    isDeletingRef.current = true;

    try {
      await mutateAsync(userId);
    } catch {
      // 문구는 아래에서 뮤테이션의 `error`로 그린다. 창은 열어 둔다.
      isDeletingRef.current = false;
    }
  };

  const cancel = () => {
    // 다시 열었을 때 이전 오류가 남아 보이지 않게 한다.
    reset();
    onCancel();
  };

  return (
    <AlertDialog
      open={open}
      onOpenChange={(nextOpen) => {
        // 지우는 중에 닫히면 실패해도 안내를 볼 수 없다.
        if (!nextOpen && !isDeleting) cancel();
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>계정을 삭제할까요?</AlertDialogTitle>
          <AlertDialogDescription>
            {describeLoss(bookCount)}
          </AlertDialogDescription>
        </AlertDialogHeader>

        {error && !error.isCanceled && (
          <FieldError className="whitespace-pre-line">
            {error.userMessage}
          </FieldError>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isDeleting}>취소</AlertDialogCancel>
          <AlertDialogAction onClick={remove} disabled={isDeleting}>
            {isDeleting ? "삭제 중…" : "계정 삭제"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
