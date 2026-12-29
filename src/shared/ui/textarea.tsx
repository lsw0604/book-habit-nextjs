import * as React from "react"

import { cn } from "@/shared/lib"

/**
 * Input과 같은 테두리·상태 규칙을 따른다. 세 줄에서 시작해 내용만큼 늘다가 열 줄에서
 * 멈추고 안에서 스크롤한다. 높이를 줄 수(`lh`)로 잡아 글씨가 커져도 줄 수가 같다. 내용만큼
 * 늘지 않는 브라우저에서는 손잡이로 늘린다.
 *
 * 글씨는 Input(15px)과 달리 16px다. 쓴 글이 상세에서 보이는 크기와 같게 둔다.
 * 라벨과 글자 수가 필요하면 `FormTextarea`를 쓴다.
 * `shadcn add textarea`로 다시 설치하면 덮어써진다.
 */
function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content max-h-[calc(10lh+1.375rem)] min-h-[calc(3lh+1.375rem)] w-full resize-none not-supports-[field-sizing:content]:resize-y rounded-md border border-input bg-background px-3 py-2.5 text-base leading-[1.6] transition-colors outline-none",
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
