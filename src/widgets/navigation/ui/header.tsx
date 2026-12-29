import { AccountMenu } from "./account-menu";

/** 모바일·PC 공통 상단 헤더. */
export function Header() {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-background px-4 md:h-16 md:px-6">
      <span className="text-lg font-bold tracking-[-0.01em] text-title">
        Book Habit
      </span>
      <AccountMenu />
    </header>
  );
}
