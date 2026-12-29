import { AccountMenu } from "./account-menu";
import { Brand } from "./brand";

/** md 미만 전용 상단 헤더. 그 이상에서는 사이드바가 같은 것을 갖는다. */
export function Header() {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between bg-background px-4 md:hidden">
      <Brand />
      <AccountMenu />
    </header>
  );
}
