"use client";

import type { LucideIcon } from "lucide-react";
import type { ComponentProps } from "react";

import { cn } from "@/shared/lib";

import { Button } from "../button";

interface InputIconButtonProps extends Omit<
  ComponentProps<typeof Button>,
  "children" | "variant" | "size" | "aria-label"
> {
  icon: LucideIcon;
  /** 아이콘만 있는 버튼이라 접근성 이름이 필수다 */
  label: string;
}

/**
 * `Input`의 자리에 넣는 표준 아이콘 버튼 (32×32px, 아이콘 16px. 터치 기기에서는 폭 44px).
 *
 * 입력칸의 한 줄(24px)보다 크므로 음수 마진으로 줄 높이 안에 눕히고, 놓인 쪽
 * 가장자리로 붙인다. 자리 밖에서 쓰면 가장자리 마진은 걸리지 않는다.
 * 나머지 props는 버튼에 그대로 전달되므로 `PopoverTrigger`의 `render`로도 쓸 수 있다.
 */
function InputIconButton({
  icon: Icon,
  label,
  className,
  type = "button",
  ...props
}: InputIconButtonProps) {
  return (
    <Button
      type={type}
      variant="ghost"
      size="icon-sm"
      aria-label={label}
      className={cn(
        "-my-1.5 text-muted-foreground hover:text-foreground pointer-coarse:h-10 pointer-coarse:w-11",
        "in-data-[slot=input-left]:-mr-1 in-data-[slot=input-left]:-ml-2 pointer-coarse:in-data-[slot=input-left]:-ml-3",
        "in-data-[slot=input-right]:-mr-2 in-data-[slot=input-right]:-ml-1 pointer-coarse:in-data-[slot=input-right]:-mr-3",
        // 비활성 버튼은 입력칸의 비활성 배경 위에 놓이므로 자기 배경을 칠하지 않는다
        "disabled:bg-transparent",
        className,
      )}
      {...props}
    >
      <Icon className="size-4" aria-hidden="true" />
    </Button>
  );
}

export { InputIconButton };
