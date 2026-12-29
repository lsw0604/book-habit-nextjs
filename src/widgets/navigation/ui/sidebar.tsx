"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { NAV_ITEMS, isNavItemActive } from "../model/nav-items";

import { cn } from "@/shared/lib";

import { AccountMenu } from "./account-menu";
import { Brand } from "./brand";

/**
 * md 이상에서 헤더와 바텀네비를 대신한다. 경계선 없이 회색 면으로만 본문과 나눈다.
 * 현재 메뉴는 로즈가 아니라 떠오른 흰 칩으로 나타낸다.
 */
export function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="hidden w-58 shrink-0 flex-col gap-6 bg-sidebar px-3 py-5 md:flex">
      <div className="px-2.5">
        <Brand />
      </div>

      <nav aria-label="주 메뉴" className="flex flex-1 flex-col gap-1">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = isNavItemActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex h-9 items-center gap-2.5 rounded-md px-2.5 text-[0.9375rem] transition-colors duration-120 outline-none focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:h-11",
                active
                  ? "bg-raised font-semibold text-foreground shadow-raised"
                  : "text-foreground-variant hover:bg-secondary-hover",
              )}
            >
              <Icon size={16} strokeWidth={2} className="shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>

      <AccountMenu />
    </div>
  );
}
