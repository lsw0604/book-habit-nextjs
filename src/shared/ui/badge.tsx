import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

import { cn } from "@/shared/lib";

/**
 * 짧은 값을 담는 회색 태그. 상태(읽는 중, 완독 등)는 이걸 쓰지 않고 점과 글자로 나타낸다.
 */
const badgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-sm px-2 py-1 text-xs leading-[1.4] whitespace-nowrap [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3",
  {
    variants: {
      variant: {
        secondary: "bg-secondary text-foreground-variant",
        /** 여럿 가운데 사용자가 바꾼 값. */
        highlight: "bg-secondary font-semibold text-foreground",
        destructive: "bg-destructive text-destructive-foreground",
      },
    },
    defaultVariants: {
      variant: "secondary",
    },
  },
);

function Badge({
  className,
  variant,
  ...props
}: ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return (
    <span
      data-slot="badge"
      className={cn(badgeVariants({ variant, className }))}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
