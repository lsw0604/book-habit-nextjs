"use client";

import { PlusIcon } from "lucide-react";
import { useEffect, useRef } from "react";
import { Controller, useFieldArray } from "react-hook-form";

import type { CustomBookNoteTemplate } from "@/entities/book-note";
import { isAPIError } from "@/shared/api";
import {
  Button,
  DialogBody,
  DialogFooter,
  DialogForm,
  FieldError,
  FormInput,
  useDialogCloseLock,
} from "@/shared/ui";

import {
  useCreateBookNoteTemplate,
  useSaveBookNoteTemplateForm,
} from "../hooks";
import {
  EMPTY_SECTION,
  getSaveBookNoteTemplateErrorMessage,
  toCreateBookNoteTemplateRequest,
} from "../lib";
import {
  BOOK_NOTE_TEMPLATE_MAX_SECTIONS,
  type SaveBookNoteTemplateFormValues,
} from "../model";
import { TemplateSectionItem } from "./template-section-item";
import { TemplateSectionMenu } from "./template-section-menu";

interface SaveBookNoteTemplateFormProps {
  onSaved: (template: CustomBookNoteTemplate) => void;
  onCancel: () => void;
}

/**
 * 내 기록법을 만드는 폼. `Dialog` 안에 넣어 쓴다.
 *
 * 그 `Dialog`는 노트 폼의 `<form>` 밖에서 그려야 한다. 안에 두면 이 폼의 submit이 React
 * 트리를 따라 올라가 쓰던 노트까지 저장한다.
 */
export function SaveBookNoteTemplateForm({
  onSaved,
  onCancel,
}: SaveBookNoteTemplateFormProps) {
  const {
    control,
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useSaveBookNoteTemplateForm();
  const { fields, append, move, remove } = useFieldArray({
    control,
    name: "sections",
  });
  const { mutateAsync: createTemplate, isPending: isSaving } =
    useCreateBookNoteTemplate();

  // 버튼이 꺼지기 전에 연달아 누르면 같은 기록법이 두 개 생긴다.
  const isSavingRef = useRef(false);

  // 저장 중에 창이 닫히면 실패해도 안내를 볼 수 없다.
  useDialogCloseLock(isSaving);

  const listRef = useRef<HTMLUListElement>(null);
  /** 칸을 뺀 자리. 누르던 메뉴가 사라지므로 그 자리에 온 칸으로 포커스를 옮긴다. */
  const removedIndexRef = useRef<number | null>(null);

  useEffect(() => {
    if (removedIndexRef.current === null) return;

    const index = Math.min(removedIndexRef.current, fields.length - 1);
    removedIndexRef.current = null;
    const item = listRef.current?.children[index];
    const target =
      item?.querySelector<HTMLElement>("[data-slot=template-section-menu]") ??
      item?.querySelector<HTMLElement>("input");
    target?.focus();
  }, [fields]);

  const save = async (values: SaveBookNoteTemplateFormValues) => {
    if (isSavingRef.current) return;
    isSavingRef.current = true;

    let saved: CustomBookNoteTemplate;
    try {
      saved = await createTemplate(toCreateBookNoteTemplateRequest(values));
    } catch (error) {
      if (isAPIError(error) && error.isCanceled) return;

      setError("root", { message: getSaveBookNoteTemplateErrorMessage(error) });
      return;
    } finally {
      isSavingRef.current = false;
    }

    onSaved(saved);
  };

  return (
    <DialogForm onSubmit={(event) => handleSubmit(save)(event)} noValidate>
      <DialogBody className="flex flex-col gap-7">
        <Controller
          name="name"
          control={control}
          render={({ field }) => (
            <FormInput
              id="book-note-template-name"
              label="이름"
              autoComplete="off"
              error={errors.name?.message}
              {...field}
            />
          )}
        />

        <div role="group" aria-labelledby="book-note-template-sections">
          <div className="flex items-baseline justify-between text-[0.8125rem] leading-5">
            <span
              id="book-note-template-sections"
              className="font-semibold text-title"
            >
              칸
            </span>
            <span className="text-muted-foreground tabular-nums">
              {fields.length} / {BOOK_NOTE_TEMPLATE_MAX_SECTIONS}
            </span>
          </div>

          <ul ref={listRef}>
            {fields.map((field, index) => (
              <TemplateSectionItem
                key={field.id}
                index={index}
                register={register}
                errors={errors.sections?.[index]}
                menu={
                  fields.length > 1 ? (
                    <TemplateSectionMenu
                      position={index + 1}
                      count={fields.length}
                      disabled={isSaving}
                      onMoveUp={() => move(index, index - 1)}
                      onMoveDown={() => move(index, index + 1)}
                      onRemove={() => {
                        removedIndexRef.current = index;
                        remove(index);
                      }}
                    />
                  ) : null
                }
              />
            ))}
          </ul>

          {fields.length < BOOK_NOTE_TEMPLATE_MAX_SECTIONS ? (
            <Button
              type="button"
              variant="ghost"
              // 글자의 왼쪽 끝을 칸 이름에 맞춘다.
              className="mt-1 -ml-4 text-foreground"
              disabled={isSaving}
              onClick={() => append(EMPTY_SECTION)}
            >
              <PlusIcon />칸 추가
            </Button>
          ) : (
            <p className="pt-3 text-[0.8125rem] leading-5 text-muted-foreground">
              칸은 {BOOK_NOTE_TEMPLATE_MAX_SECTIONS}개까지 만들 수 있어요.
            </p>
          )}
        </div>
      </DialogBody>

      {errors.root && (
        <FieldError className="whitespace-pre-line">
          {errors.root.message}
        </FieldError>
      )}

      <DialogFooter>
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
          disabled={isSaving}
        >
          취소
        </Button>
        <Button type="submit" disabled={isSaving}>
          {isSaving ? "만드는 중…" : "만들기"}
        </Button>
      </DialogFooter>
    </DialogForm>
  );
}
