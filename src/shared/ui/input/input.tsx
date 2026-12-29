import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"

import { cn } from "@/shared/lib"

/**
 * DESIGN.md의 Input 규격(42px, 15px)에 맞춰 shadcn 기본값을 바꿨다.
 *
 * 이 파일은 `shared/ui/input/` 폴더 안에 있다. `shadcn add input`은 `shared/ui/input.tsx`에
 * 새로 만들므로, 다시 설치했다면 여기로 옮기고 아래 클래스를 다시 적용한다.
 *
 * 좁은 화면에서는 16px로 둔다. iOS Safari는 그보다 작은 입력칸을 누르면 화면을 확대한다.
 */
function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "w-full min-w-0 rounded-md border border-input bg-background px-3 py-2 text-base leading-6 md:text-[0.9375rem] transition-colors outline-none",
        "file:inline-flex file:border-0 file:bg-transparent file:text-sm file:font-semibold file:text-foreground",
        "placeholder:text-placeholder",
        "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20",
        "disabled:pointer-events-none disabled:cursor-not-allowed disabled:border-transparent disabled:bg-disabled disabled:text-disabled-foreground",
        "aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20",
        className
      )}
      {...props}
    />
  )
}

/**
 * 안에 `<input>`을 품는 복합 입력(InputDatepicker·InputTimepicker)의 껍데기.
 * 위 `Input`과 같은 규정을 wrapper 기준 선택자로 옮긴 것이라, **둘은 항상 같이 바꾼다.**
 *
 * - focus-visible → focus-within
 * - disabled → has-[input:disabled]
 * - aria-invalid → has-[[aria-invalid=true]] (안쪽 input에 aria-invalid를 건다)
 *
 * 높이는 고정하지 않고 Input과 같은 padding + 한 줄(24px)로 맞춘다.
 * 한 줄보다 키가 큰 자식(아이콘 버튼 등)은 `-my-1.5`로 줄 높이 안에 눕힌다.
 */
const inputShellClassName = cn(
  "flex items-center rounded-md border border-input bg-background px-3 py-2 text-base leading-6 md:text-[0.9375rem] transition-colors",
  "focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/20",
  "has-[input:disabled]:cursor-not-allowed has-[input:disabled]:border-transparent has-[input:disabled]:bg-disabled has-[input:disabled]:text-disabled-foreground",
  "has-[[aria-invalid=true]]:border-destructive has-[[aria-invalid=true]]:ring-3 has-[[aria-invalid=true]]:ring-destructive/20"
)

export { Input, inputShellClassName }
