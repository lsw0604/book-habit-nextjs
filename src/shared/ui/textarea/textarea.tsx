import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

import { cn } from "@/shared/lib";

/**
 * 글씨와 높이. 테두리는 없다. `Textarea`와 `TextareaBase`가 각자 테두리를 두른다.
 *
 * - 글씨는 쓴 글이 상세에서 보이는 모습과 같다. 옮겨 적는 동안 다시 읽을 모습이 보인다.
 *   Input(15px)보다 큰 것도 그래서다.
 * - 세 줄에서 시작해 내용만큼 늘다가 열 줄에서 멈추고 안에서 스크롤한다. 줄 수(`lh`)로
 *   잡아 글씨가 달라도 줄 수가 같다. 내용만큼 늘지 않는 브라우저에서는 손잡이로 늘린다.
 */
const textareaVariants = cva(
  "field-sizing-content w-full min-w-0 resize-none outline-none not-supports-[field-sizing:content]:resize-y placeholder:font-normal placeholder:text-placeholder disabled:cursor-not-allowed",
  {
    variants: {
      variant: {
        /** 메모, 노트처럼 내가 쓴 글 */
        default: "text-base leading-[1.6]",
        /** 책에서 옮겨 적은 문장 */
        quote: "text-[1.0625rem] leading-[1.6] font-semibold",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

type TextareaVariantProps = VariantProps<typeof textareaVariants>;

/**
 * 상태 없는 긴 글 입력 프리미티브. 테두리와 상태 규칙은 `Input`과 같다.
 *
 * 글자 수나 안쪽 버튼이 필요하면 `TextareaBase`, 라벨과 오류까지 필요하면 `FormTextarea`를
 * 쓴다. `shadcn add textarea`는 `shared/ui/textarea.tsx`에 새로 만들므로, 다시 설치했다면
 * 지우고 이 파일을 쓴다.
 */
function Textarea({
  variant,
  className,
  ...props
}: React.ComponentProps<"textarea"> & TextareaVariantProps) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        textareaVariants({ variant }),
        // 위아래 여백과 테두리(22px)를 더해야 글이 보이는 자리가 세 줄, 열 줄이 된다.
        "max-h-[calc(10lh+1.375rem)] min-h-[calc(3lh+1.375rem)]",
        "rounded-md border border-input bg-background px-3 py-2.5 transition-colors",
        "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20",
        "disabled:border-transparent disabled:bg-disabled disabled:text-disabled-foreground",
        "aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20",
        className,
      )}
      {...props}
    />
  );
}

export { Textarea, textareaVariants, type TextareaVariantProps };
