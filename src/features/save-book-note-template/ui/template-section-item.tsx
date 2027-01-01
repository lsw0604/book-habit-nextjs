"use client";

import { useSortable } from "@dnd-kit/sortable";
import { XIcon } from "lucide-react";
import type { UseFormRegister } from "react-hook-form";

import { cn } from "@/shared/lib";
import { Button, FieldError } from "@/shared/ui";

import type { SaveBookNoteTemplateFormInput } from "../model";
import { BareInput } from "./bare-input";
import { TemplateSectionHandle } from "./template-section-handle";

interface TemplateSectionItemProps {
  /** 끌기에서 칸을 가리키는 값. 순서가 바뀌어도 그대로다. */
  id: string;
  index: number;
  /** 모든 칸의 수. 하나뿐이면 옮기거나 뺄 수 없다. */
  count: number;
  register: UseFormRegister<SaveBookNoteTemplateFormInput>;
  errors?: { label?: { message?: string }; prompt?: { message?: string } };
  disabled: boolean;
  onMove: (to: number) => void;
  onRemove: () => void;
}

/**
 * 기록법의 칸 하나. 책에 붙이는 색인처럼 칸 이름은 탭에, 안내 질문은 그 아래 종이에 적는다.
 * 놓인 곳이 달라 두 입력칸이 한 덩어리로 보이지 않는다.
 */
export function TemplateSectionItem({
  id,
  index,
  count,
  register,
  errors,
  disabled,
  onMove,
  onRemove,
}: TemplateSectionItemProps) {
  const {
    setNodeRef,
    setActivatorNodeRef,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({ id, disabled });
  const position = index + 1;
  const canArrange = count > 1;
  const labelError = errors?.label?.message;
  const promptError = errors?.prompt?.message;
  const labelErrorId = `template-section-${index}-label-error`;
  const promptErrorId = `template-section-${index}-prompt-error`;

  return (
    <li
      ref={setNodeRef}
      data-slot="template-section"
      data-dragging={isDragging || undefined}
      className="group/section motion-reduce:transition-none! data-dragging:relative data-dragging:z-10"
      style={{
        transform: transform
          ? `translate3d(0, ${Math.round(transform.y)}px, 0)`
          : undefined,
        transition,
      }}
    >
      <div className="flex items-end">
        {canArrange ? (
          <TemplateSectionHandle
            position={position}
            count={count}
            disabled={disabled}
            dragRef={setActivatorNodeRef}
            dragListeners={listeners}
            onMoveUp={() => onMove(index - 1)}
            onMoveDown={() => onMove(index + 1)}
          />
        ) : null}
        <div
          className={cn(
            // 종이의 윗선을 1px 덮어 탭과 종이가 이어져 보이게 한다.
            "relative top-px min-w-0 rounded-t-lg border border-b-0 border-input bg-secondary-hover transition-colors duration-120 group-has-[input:focus]/section:border-primary group-has-[input:focus]/section:bg-heat-1 group-data-dragging/section:border-primary group-data-dragging/section:bg-heat-1",
            !canArrange && "ml-3",
            labelError &&
              "border-destructive group-has-[input:focus]/section:border-destructive",
          )}
        >
          <BareInput
            aria-label={`${position}번째 칸 이름`}
            aria-invalid={!!labelError}
            aria-describedby={labelError ? labelErrorId : undefined}
            placeholder="칸 이름"
            className="field-sizing-content h-10 w-auto max-w-full min-w-24 px-3.5 text-lg font-semibold text-title placeholder:text-foreground-variant"
            {...register(`sections.${index}.label`)}
          />
        </div>
        {canArrange ? (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="ml-auto text-muted-foreground"
            aria-label={`${position}번째 칸 빼기`}
            disabled={disabled}
            onClick={onRemove}
          >
            <XIcon />
          </Button>
        ) : null}
      </div>

      <div className="rounded-lg border border-input bg-background px-3.5 pb-3 transition-colors duration-120 group-has-[input:focus]/section:border-primary group-data-dragging/section:border-primary group-data-dragging/section:shadow-overlay">
        {labelError ? (
          <FieldError id={labelErrorId} className="pt-3">
            {labelError}
          </FieldError>
        ) : null}
        <BareInput
          aria-label={`${position}번째 칸 안내 질문`}
          aria-invalid={!!promptError}
          aria-describedby={promptError ? promptErrorId : undefined}
          placeholder="안내 질문 (선택)"
          // 좁은 화면에서는 16px보다 줄이지 않는다. iOS Safari가 화면을 확대한다.
          // 포커스 때 굵어지는 1px은 그림자로 그려 아래가 밀리지 않게 한다.
          className={cn(
            "h-12 border-b border-input text-base text-foreground focus:border-primary focus:shadow-[0_1px_0_var(--primary)] md:text-[0.9375rem]",
            promptError &&
              "border-destructive focus:border-destructive focus:shadow-[0_1px_0_var(--destructive)]",
          )}
          {...register(`sections.${index}.prompt`)}
        />
        {promptError ? (
          <FieldError id={promptErrorId} className="pt-2">
            {promptError}
          </FieldError>
        ) : null}
        {/* 노트에서 글을 쓸 자리. 입력칸이 아니라 모양만 있다. */}
        <div aria-hidden className="*:h-7.5 *:border-b *:border-border">
          <div />
          <div />
        </div>
      </div>
    </li>
  );
}
