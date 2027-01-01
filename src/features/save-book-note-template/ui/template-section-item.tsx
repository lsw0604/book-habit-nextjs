"use client";

import type { ReactNode } from "react";
import type { UseFormRegister } from "react-hook-form";

import { cn } from "@/shared/lib";
import { FieldError } from "@/shared/ui";

import type { SaveBookNoteTemplateFormInput } from "../model";

interface TemplateSectionItemProps {
  index: number;
  register: UseFormRegister<SaveBookNoteTemplateFormInput>;
  errors?: { label?: { message?: string }; prompt?: { message?: string } };
  /** 칸의 메뉴. 칸이 하나뿐이면 없다. */
  menu: ReactNode;
}

const inputClassName =
  "block w-full min-w-0 bg-transparent outline-none placeholder:font-normal placeholder:text-placeholder";

/**
 * 기록법의 칸 하나. 이름과 안내 질문을 테두리 상자 대신 밑줄 하나로 묶는다. 칸이 열 개까지
 * 늘어 상자를 쓰면 카드 목록처럼 보인다. 쓰는 곳이 여기뿐이라 `shared/ui`에 두지 않는다.
 */
export function TemplateSectionItem({
  index,
  register,
  errors,
  menu,
}: TemplateSectionItemProps) {
  const position = index + 1;
  const labelError = errors?.label?.message;
  const promptError = errors?.prompt?.message;
  const labelErrorId = `template-section-${index}-label-error`;
  const promptErrorId = `template-section-${index}-prompt-error`;

  return (
    <li
      className={cn(
        // 포커스 때 굵어지는 1px은 그림자로 그려 아래 칸이 밀리지 않게 한다.
        "relative border-b border-input py-2 transition-colors has-[input:focus]:border-ring has-[input:focus]:shadow-[0_1px_0_var(--ring)]",
        (labelError || promptError) &&
          "border-destructive has-[input:focus]:border-destructive has-[input:focus]:shadow-[0_1px_0_var(--destructive)]",
      )}
    >
      <input
        aria-label={`${position}번째 칸 이름`}
        aria-invalid={!!labelError}
        aria-describedby={labelError ? labelErrorId : undefined}
        placeholder="칸 이름"
        autoComplete="off"
        className={cn(
          inputClassName,
          "h-9 pr-12 text-lg font-semibold text-title",
        )}
        {...register(`sections.${index}.label`)}
      />
      <input
        aria-label={`${position}번째 칸 안내 질문`}
        aria-invalid={!!promptError}
        aria-describedby={promptError ? promptErrorId : undefined}
        placeholder="안내 질문 (선택)"
        autoComplete="off"
        // 좁은 화면에서는 16px보다 줄이지 않는다. iOS Safari가 화면을 확대한다.
        className={cn(
          inputClassName,
          "h-8 text-base text-foreground-variant md:text-sm",
        )}
        {...register(`sections.${index}.prompt`)}
      />
      {labelError ? (
        <FieldError id={labelErrorId}>{labelError}</FieldError>
      ) : null}
      {promptError ? (
        <FieldError id={promptErrorId}>{promptError}</FieldError>
      ) : null}
      {menu}
    </li>
  );
}
