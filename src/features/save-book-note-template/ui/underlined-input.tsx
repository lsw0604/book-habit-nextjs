import type { ComponentProps } from "react";

import { cn } from "@/shared/lib";
import { FieldError, Label } from "@/shared/ui";

interface UnderlinedInputProps extends ComponentProps<"input"> {
  /** 라벨과 오류를 칸과 잇는 데 쓴다. */
  id: string;
  /** 보이는 라벨. 없으면 `aria-label`을 준다. */
  label?: string;
  error?: string;
}

/** 상자 대신 밑줄만 있는 입력칸. 기록법 이름과 칸 이름처럼 제목이 되는 글에 쓴다. */
export function UnderlinedInput({
  id,
  label,
  error,
  className,
  ...props
}: UnderlinedInputProps) {
  const errorId = `${id}-error`;

  return (
    <div>
      {label ? <Label htmlFor={id}>{label}</Label> : null}
      <input
        id={id}
        autoComplete="off"
        aria-invalid={!!error}
        aria-describedby={error ? errorId : undefined}
        className={cn(
          // 포커스 때 밑줄이 굵어지는 1px만큼 여백을 줄여 아래가 밀리지 않게 한다.
          "block w-full min-w-0 border-b border-input bg-transparent pb-px outline-none placeholder:font-normal placeholder:text-placeholder focus:border-b-2 focus:border-primary focus:pb-0",
          error && "border-destructive focus:border-destructive",
          className,
        )}
        {...props}
      />
      {error ? (
        <FieldError id={errorId} className="mt-2">
          {error}
        </FieldError>
      ) : null}
    </div>
  );
}
