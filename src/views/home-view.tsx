"use client";

import { SearchIcon } from "lucide-react";
import Link from "next/link";

import { useCachedSession } from "@/entities/user";
import { useToday } from "@/shared/hooks";
import { cn, formatDate } from "@/shared/lib";
import { buttonVariants } from "@/shared/ui";
import { CurrentlyReading } from "@/widgets/currently-reading";
import { MonthlyReadingGoals } from "@/widgets/monthly-reading-goals";
import { ReadingActivity } from "@/widgets/reading-activity";

/**
 * 홈. 읽는 중인 책 → 독서 활동 → 이번 달 목표 순이다.
 *
 * 기록을 맨 위에 두는 이유는 나머지 둘이 모두 기록에서 나오기 때문이다. 로그인하지
 * 않아도 열리는 화면이라, 조회하는 widget은 세션이 있을 때만 그린다.
 */
export function HomeView() {
  const { isAuthenticated } = useCachedSession();

  return isAuthenticated ? <MemberHome /> : <GuestHome />;
}

function MemberHome() {
  // 서버와 하이드레이션 첫 렌더에서는 `null`이다. 서버 시간대로 이번 달을 정하지 않는다.
  const today = useToday();

  return (
    <div className="mx-auto grid w-full max-w-280 gap-12 px-4 py-6 md:px-12 md:py-10 lg:grid-cols-2 lg:grid-rows-[auto_auto_1fr]">
      <header className="flex flex-col gap-1 lg:col-span-2">
        <p className="text-sm leading-normal text-muted-foreground">오늘</p>
        <h1 className="min-h-[1.25em] text-[1.75rem] leading-tight font-bold tracking-[-0.02em] text-title md:text-[2rem]">
          <span className="sr-only">홈 </span>
          {today ? formatDate(today, "monthDay") : null}
        </h1>
      </header>
      <div className="min-w-0">
        <CurrentlyReading />
      </div>
      {/* 넓은 화면에서는 오른쪽 열을 통째로 쓴다. 읽는 순서는 좁은 화면과 같다. */}
      <div className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-2">
        {today ? <ReadingActivity today={today} /> : null}
      </div>
      <div className="min-w-0">
        {today ? <MonthlyReadingGoals today={today} /> : null}
      </div>
    </div>
  );
}

function GuestHome() {
  return (
    <div className="mx-auto flex h-full w-full max-w-sm flex-col items-center justify-center gap-6 p-4 text-center">
      <div className="flex flex-col gap-2">
        <h1 className="text-[1.75rem] leading-tight font-bold tracking-[-0.02em] text-title md:text-[2rem]">
          오늘 읽은 만큼 남겨 보세요
        </h1>
        <p className="text-base leading-[1.6] text-muted-foreground">
          읽은 쪽수와 시간을 기록하면 이어 읽은 날과 목표가 쌓여요.
        </p>
      </div>
      <div className="flex w-full flex-col gap-2">
        <Link href="/login" className={cn(buttonVariants())}>
          로그인
        </Link>
        <Link
          href="/search"
          className={cn(buttonVariants({ variant: "ghost" }))}
        >
          <SearchIcon />책 검색하기
        </Link>
      </div>
    </div>
  );
}
