import * as React from "react"

import { cn } from "@/shared/lib"

/**
 * Input과 같은 테두리·상태 규칙을 따르고 줄 간격만 넓다. 세 줄에서 시작해 내용만큼 늘다가
 * 열 줄쯤에서 멈추고 안에서 스크롤한다. `shadcn add textarea`로 다시 설치하면 덮어써진다.
 */
function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content max-h-66 min-h-24 w-full resize-none rounded-md border border-input bg-background px-3 py-2.5 text-base leading-[1.6] md:text-[0.9375rem] transition-colors outline-none",
        "placeholder:text-placeholder",
        "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20",
        "disabled:cursor-not-allowed disabled:border-transparent disabled:bg-disabled disabled:text-disabled-foreground",
        "aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
