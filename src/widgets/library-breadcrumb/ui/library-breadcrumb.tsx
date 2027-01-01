import Link from "next/link";
import { Fragment } from "react";

interface LibraryBreadcrumbProps {
  /** "서재" 뒤에 이어 붙는다. 마지막이 지금 화면이다. */
  items: readonly { label: string; href?: string }[];
}

const linkClassName =
  "rounded-xs outline-none hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring";

/** 서재 아래 화면의 현재 위치. */
export function LibraryBreadcrumb({ items }: LibraryBreadcrumbProps) {
  return (
    <nav
      aria-label="현재 위치"
      className="flex min-w-0 gap-1.5 text-[0.8125rem] leading-normal text-muted-foreground"
    >
      <Link href="/library" className={`shrink-0 ${linkClassName}`}>
        서재
      </Link>
      {items.map(({ label, href }) => (
        <Fragment key={label}>
          <span aria-hidden>/</span>
          {href ? (
            <Link href={href} className={`truncate ${linkClassName}`}>
              {label}
            </Link>
          ) : (
            <span
              aria-current="page"
              className="truncate text-foreground-variant"
            >
              {label}
            </span>
          )}
        </Fragment>
      ))}
    </nav>
  );
}
