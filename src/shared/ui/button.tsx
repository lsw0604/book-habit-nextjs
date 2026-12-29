import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/shared/lib"

/**
 * DESIGN.md의 버튼 규격에 맞춰 shadcn 기본값을 바꿨다. `shadcn add button`으로 다시
 * 설치하면 덮어써진다.
 *
 * - 높이 40px(sm 32 · lg 48), 15px/600. 손가락으로 누르는 기기에서는 44px 이상으로 커진다.
 * - 보조 버튼은 테두리 없이 회색 면이다. 테두리형(outline)은 두지 않는다.
 * - 비활성은 투명도가 아니라 회색 면과 흐린 글씨로 나타낸다.
 */
const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-md bg-clip-padding text-[0.9375rem] leading-none font-semibold whitespace-nowrap transition-colors duration-120 outline-none select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-disabled disabled:text-disabled-foreground motion-reduce:transition-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-pressed",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary-hover aria-expanded:bg-secondary-hover",
        ghost:
          "text-foreground-variant hover:bg-accent hover:text-foreground aria-expanded:bg-accent",
        /** 삭제처럼 되돌릴 수 없는 동작에만 쓴다. */
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive/85",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 gap-2 px-4 pointer-coarse:h-11",
        sm: "h-8 gap-1.5 rounded-sm px-3 text-[0.8125rem] pointer-coarse:h-11",
        lg: "h-12 gap-2 rounded-lg px-5 text-base leading-none",
        icon: "size-10 pointer-coarse:size-11",
        "icon-sm": "size-8 rounded-sm pointer-coarse:size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
