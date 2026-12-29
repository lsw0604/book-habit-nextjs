"use client";

import type { ComponentProps } from "react";

import { cn } from "@/shared/lib";

import { FieldError } from "./field";
import { Input } from "./input";
import { Label } from "./label";

interface FormInputProps extends ComponentProps<typeof Input> {
  /** input과 label을 연결하고 에러 메시지 id를 생성하는 데 쓰인다. 필수. */
  id: string;
  label?: string;
  /** 에러 메시지. 존재하면 aria-invalid가 켜지고 메시지가 렌더링된다. */
  error?: string;
}

/** 라벨과 에러 문구를 갖춘 `Input`. `className`은 바깥 wrapper에 붙는다. */
export function FormInput({
  id,
  label,
  error,
  className,
  ...props
}: FormInputProps) {
  const errorId = `${id}-error`;

  return (
    <div className={cn("w-full space-y-2", className)}>
      {label && <Label htmlFor={id}>{label}</Label>}
      <Input
        id={id}
        aria-invalid={!!error}
        aria-describedby={error ? errorId : undefined}
        {...props}
      />
      {error && <FieldError id={errorId}>{error}</FieldError>}
    </div>
  );
}
