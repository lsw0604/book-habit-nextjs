import type { ComponentProps } from "react";

import { cn } from "@/shared/lib";

/** 테두리와 여백이 없는 입력칸. 경계는 감싸는 쪽(제목의 밑줄, 탭, 종이)이 그린다. */
export function BareInput({ className, ...props }: ComponentProps<"input">) {
  return (
    <input
      autoComplete="off"
      className={cn(
        "block w-full min-w-0 bg-transparent outline-none placeholder:font-normal placeholder:text-placeholder",
        className,
      )}
      {...props}
    />
  );
}
