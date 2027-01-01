"use client";

import { SettingsIcon, UserIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { useCachedSession, type User } from "@/entities/user";
import { LogoutButton, useGetIsLoggingOut } from "@/features/logout";
import { cn } from "@/shared/lib";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Button,
  buttonVariants,
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
  Separator,
} from "@/shared/ui";

/** 헤더 오른쪽 끝. 로그인하지 않아도 보는 화면이 있어 요청 없이 캐시된 세션만 읽는다. */
export function AccountMenu() {
  const { user } = useCachedSession();
  const pathname = usePathname();

  if (user === null) {
    return (
      <Link
        href={`/login?redirectTo=${encodeURIComponent(pathname)}`}
        className={cn(
          buttonVariants({ variant: "ghost", size: "sm" }),
          "min-h-11",
        )}
      >
        로그인
      </Link>
    );
  }

  return <MemberMenu user={user} />;
}

function MemberMenu({ user }: { user: User }) {
  const [open, setOpen] = useState(false);
  const getIsLoggingOut = useGetIsLoggingOut();
  // 로그아웃 요청 중에 닫히면 실패해도 안내를 볼 곳이 없다.
  const changeOpen = (next: boolean) => {
    if (next || !getIsLoggingOut()) setOpen(next);
  };

  return (
    <Popover open={open} onOpenChange={changeOpen}>
      <PopoverTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full"
            aria-label="내 계정"
          />
        }
      >
        <Avatar>
          <AvatarImage src={user.profile} alt="" />
          <AvatarFallback>
            <UserIcon className="size-4" aria-hidden />
          </AvatarFallback>
        </Avatar>
      </PopoverTrigger>
      <PopoverContent align="end" className="flex flex-col gap-2 p-2">
        <div className="flex flex-col gap-1 px-3 py-2">
          <PopoverTitle className="text-base leading-[1.6] font-semibold wrap-break-word text-foreground">
            {user.name ?? user.email}
          </PopoverTitle>
          {user.name !== null && (
            <PopoverDescription className="wrap-break-word">
              {user.email}
            </PopoverDescription>
          )}
        </div>
        <Separator />
        <div className="flex flex-col">
          <Link
            href="/settings"
            // 메뉴는 화면을 옮겨도 남는 셸에 있어 직접 닫아야 한다.
            onClick={() => changeOpen(false)}
            className={cn(
              buttonVariants({ variant: "ghost" }),
              "w-full justify-start px-3",
            )}
          >
            <SettingsIcon className="size-5" aria-hidden />
            설정
          </Link>
          <LogoutButton />
        </div>
      </PopoverContent>
    </Popover>
  );
}
