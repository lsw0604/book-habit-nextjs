import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"

import { cn } from "@/shared/lib"

/**
 * DESIGN.md ④ Component Stylings의 Input 규정에 맞춰 shadcn 기본값을 수정했다.
 *
 * 이 파일은 `shared/ui/input/` 폴더 안에 있다. `shadcn add input`은 원래 자리
 * (`shared/ui/input.tsx`)에 새 파일을 만들므로, 재설치했다면 그 파일을 여기로
 * 옮기고 아래 항목을 다시 적용한다:
 *
 * - padding 10px 12px, Body 16px (기본은 h-8 px-2.5 py-1 text-sm)
 * - focus: border.focus + `0 0 0 3px` at **20%** (기본은 50%)
 * - disabled: 배경 action.disabled (기본은 opacity-50)
 *
 * Button의 focus는 2px solid + offset이고 Input은 3px 그림자다.
 * 규정이 서로 달라 일부러 다르게 뒀다.
 */
function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "w-full min-w-0 rounded-lg border border-input bg-transparent px-3 py-2.5 text-base transition-colors outline-none",
        "file:inline-flex file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground",
        "placeholder:text-muted-foreground",
        "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20",
        "disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-disabled disabled:text-muted-foreground",
        "aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20",
        // 다크에서는 dark:bg-input/30이 disabled:bg-disabled를 이기므로 비활성 배경을 다시 건다
        "dark:bg-input/30 dark:disabled:bg-disabled",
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
  "flex items-center rounded-lg border border-input bg-transparent px-3 py-2.5 text-base transition-colors",
  "focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/20",
  "has-[input:disabled]:cursor-not-allowed has-[input:disabled]:bg-disabled has-[input:disabled]:text-muted-foreground",
  "has-[[aria-invalid=true]]:border-destructive has-[[aria-invalid=true]]:ring-3 has-[[aria-invalid=true]]:ring-destructive/20",
  "dark:bg-input/30 dark:has-[input:disabled]:bg-disabled"
)

export { Input, inputShellClassName }
