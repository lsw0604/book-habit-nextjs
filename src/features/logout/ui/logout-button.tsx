"use client";

import { LogOutIcon } from "lucide-react";
import { useRef } from "react";

import { Button, FieldError } from "@/shared/ui";

import { useLogout } from "../hooks";

export function LogoutButton() {
  const { mutateAsync: logout, isPending, isSuccess, error } = useLogout();
  const isLoggingOutRef = useRef(false);

  const handleClick = async () => {
    if (isLoggingOutRef.current) return;
    isLoggingOutRef.current = true;

    try {
      await logout();
    } catch {
      // 문구는 아래에서 뮤테이션의 `error`로 그린다.
      isLoggingOutRef.current = false;
    }
  };

  return (
    <div className="flex flex-col gap-2">
      {/* 성공해도 로그인 화면이 새로 뜰 때까지 잠깐 남아 있으므로 계속 막아 둔다. */}
      <Button
        variant="ghost"
        className="w-full justify-start px-3"
        disabled={isPending || isSuccess}
        onClick={handleClick}
      >
        <LogOutIcon className="size-5" aria-hidden />
        {isPending || isSuccess ? "로그아웃하는 중…" : "로그아웃"}
      </Button>
      {error && !error.isCanceled && (
        <FieldError className="px-3 pb-2">{error.userMessage}</FieldError>
      )}
    </div>
  );
}
