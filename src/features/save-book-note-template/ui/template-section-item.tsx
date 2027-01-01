"use client";

import { useSortable } from "@dnd-kit/sortable";
import { ChevronUpIcon, XIcon } from "lucide-react";
import {
  Controller,
  useWatch,
  type Control,
  type UseFormRegister,
} from "react-hook-form";

import { cn } from "@/shared/lib";
import { Button, FieldError, FormTextarea } from "@/shared/ui";

import {
  BOOK_NOTE_TEMPLATE_PROMPT_MAX_LENGTH,
  countTemplateText,
  type SaveBookNoteTemplateFormInput,
} from "../model";
import { TemplateSectionHandle } from "./template-section-handle";
import { UnderlinedInput } from "./underlined-input";

interface TemplateSectionItemProps {
  /** 끌기에서 칸을 가리키는 값. 순서가 바뀌어도 그대로다. */
  id: string;
  index: number;
  /** 모든 칸의 수. 하나뿐이면 옮기거나 뺄 수 없다. */
  count: number;
  isOpen: boolean;
  control: Control<SaveBookNoteTemplateFormInput>;
  register: UseFormRegister<SaveBookNoteTemplateFormInput>;
  errors?: { label?: { message?: string }; prompt?: { message?: string } };
  disabled: boolean;
  onOpen: () => void;
  onClose: () => void;
  onMove: (to: number) => void;
  onRemove: () => void;
}

/**
 * 기록법의 칸 하나. 접으면 이름과 질문만 보이는 행이고, 열면 입력칸이 나온다. 한 번에 하나만
 * 열려 칸이 열 개여도 한눈에 보이고 끌어 옮기기 쉽다.
 */
export function TemplateSectionItem({
  id,
  index,
  count,
  isOpen,
  control,
  register,
  errors,
  disabled,
  onOpen,
  onClose,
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

  return (
    <li
      ref={setNodeRef}
      data-slot="template-section"
      data-dragging={isDragging || undefined}
      className={cn(
        "flex items-start motion-reduce:transition-none! data-dragging:relative data-dragging:z-10 data-dragging:-mx-2.5 data-dragging:rounded-lg data-dragging:border-transparent data-dragging:px-2.5 data-dragging:shadow-overlay sm:data-dragging:-mx-3.5 sm:data-dragging:px-3.5",
        isOpen
          ? // 테두리만 바깥으로 넓혀, 여닫아도 손잡이와 글자가 제자리에 있게 한다.
            "-mx-2.5 my-2 rounded-lg border border-border bg-background px-2.25 py-4 shadow-raised data-dragging:px-2.25 sm:-mx-3.5 sm:px-3.25 sm:data-dragging:px-3.25"
          : "border-b border-border bg-background py-1",
      )}
      style={{
        transform: transform
          ? `translate3d(0, ${Math.round(transform.y)}px, 0)`
          : undefined,
        transition,
      }}
    >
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

      {isOpen ? (
        <div className={cn("min-w-0 flex-1", canArrange && "pl-2")}>
          <div className="space-y-3.5">
            {/* X를 겹쳐 띄우지 않고 나란히 둔다. 겹치면 이름을 고치려다 칸을 빼기 쉽다. */}
            <div className="flex items-start gap-2">
              <div className="min-w-0 flex-1">
                <UnderlinedInput
                  id={`template-section-${index}-label`}
                  label="칸 이름"
                  aria-label={`${position}번째 칸 이름`}
                  error={errors?.label?.message}
                  className="h-9 text-base font-semibold text-foreground md:text-[0.9375rem] pointer-coarse:h-11"
                  {...register(`sections.${index}.label`)}
                />
              </div>
              {canArrange ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  className="-mt-2 -mr-2 text-muted-foreground pointer-coarse:-mt-3.5 pointer-coarse:-mr-2.5 pointer-coarse:size-11"
                  aria-label={`${position}번째 칸 빼기`}
                  title="빼기"
                  disabled={disabled}
                  onClick={onRemove}
                >
                  <XIcon />
                </Button>
              ) : null}
            </div>
            <Controller
              control={control}
              name={`sections.${index}.prompt`}
              render={({ field }) => (
                <FormTextarea
                  {...field}
                  id={`template-section-${index}-prompt`}
                  label="안내 질문"
                  optional
                  aria-label={`${position}번째 칸 안내 질문`}
                  variant="hint"
                  textareaClassName="min-h-[2lh]"
                  limit={BOOK_NOTE_TEMPLATE_PROMPT_MAX_LENGTH}
                  countText={countTemplateText}
                  error={errors?.prompt?.message}
                />
              )}
            />
          </div>
          {canArrange ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="mx-auto mt-2 -mb-2 flex w-16 text-muted-foreground pointer-coarse:mt-1 pointer-coarse:-mb-3 pointer-coarse:h-11 pointer-coarse:w-24"
              aria-label={`${position}번째 칸 접기`}
              title="접기"
              disabled={disabled}
              onClick={onClose}
            >
              <ChevronUpIcon />
            </Button>
          ) : null}
        </div>
      ) : (
        <ClosedSection
          index={index}
          control={control}
          error={errors?.label?.message ?? errors?.prompt?.message}
          disabled={disabled}
          onOpen={onOpen}
        />
      )}
    </li>
  );
}

/** 접힌 칸. 적은 글을 자르지 않고, 질문이 길면 다음 줄로 내린다. */
function ClosedSection({
  index,
  control,
  error,
  disabled,
  onOpen,
}: {
  index: number;
  control: Control<SaveBookNoteTemplateFormInput>;
  error?: string;
  disabled: boolean;
  onOpen: () => void;
}) {
  const section = useWatch({ control, name: `sections.${index}` });
  const label = section?.label.trim();
  const prompt = section?.prompt.trim();
  const errorId = `template-section-${index}-error`;

  return (
    <div className="min-w-0 flex-1">
      <button
        type="button"
        data-slot="section-row"
        className="flex min-h-10 w-full cursor-pointer flex-wrap content-center items-baseline gap-x-2.5 rounded-md px-2 py-1.5 text-left outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed pointer-coarse:min-h-11"
        aria-describedby={error ? errorId : undefined}
        disabled={disabled}
        onClick={onOpen}
      >
        <span className="sr-only">{index + 1}번째 칸 고치기. </span>
        <span
          data-slot="section-label"
          className={cn(
            "max-w-full text-[0.9375rem] leading-6 wrap-break-word",
            label ? "font-semibold text-foreground" : "text-muted-foreground",
          )}
        >
          {label || "이름 없는 칸"}
        </span>
        {prompt ? (
          <span className="max-w-full text-sm leading-normal wrap-break-word whitespace-pre-line text-muted-foreground">
            {prompt}
          </span>
        ) : null}
      </button>
      {error ? (
        <FieldError id={errorId} className="px-2 pb-1.5">
          {error}
        </FieldError>
      ) : null}
    </div>
  );
}
