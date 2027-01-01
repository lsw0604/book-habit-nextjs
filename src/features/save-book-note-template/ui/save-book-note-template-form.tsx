"use client";

import { PlusIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Controller, useFieldArray } from "react-hook-form";

import type { CustomBookNoteTemplate } from "@/entities/book-note";
import { isAPIError } from "@/shared/api";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Button,
  DialogFooter,
  FieldError,
  FormInput,
} from "@/shared/ui";

import {
  useCreateBookNoteTemplate,
  useSaveBookNoteTemplateForm,
  useUpdateBookNoteTemplate,
} from "../hooks";
import {
  EMPTY_SECTION,
  getSaveBookNoteTemplateErrorMessage,
  toCreateBookNoteTemplateRequest,
  toUpdateBookNoteTemplateRequest,
} from "../lib";
import {
  BOOK_NOTE_TEMPLATE_MAX_SECTIONS,
  type SaveBookNoteTemplateFormValues,
} from "../model";
import { TemplateSectionItem } from "./template-section-item";
import { TemplateSectionMenu } from "./template-section-menu";

interface SaveBookNoteTemplateFormProps {
  /** 있으면 수정, 없으면 만들기. */
  template?: CustomBookNoteTemplate;
  /** 빼면 저장하지 않은 글이 사라지는 칸의 `key`. */
  unsavedKeys?: readonly string[];
  onSaved: (template: CustomBookNoteTemplate) => void;
  onCancel: () => void;
}

/** 내 기록법을 만들고 고치는 폼. 칸이 열 개까지 늘어 창이 아니라 페이지에 둔다. */
export function SaveBookNoteTemplateForm({
  template,
  unsavedKeys = [],
  onSaved,
  onCancel,
}: SaveBookNoteTemplateFormProps) {
  const {
    control,
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useSaveBookNoteTemplateForm(template);
  const { fields, append, move, remove } = useFieldArray({
    control,
    name: "sections",
  });
  const { mutateAsync: createTemplate, isPending: isCreating } =
    useCreateBookNoteTemplate();
  const { mutateAsync: updateTemplate, isPending: isUpdating } =
    useUpdateBookNoteTemplate();
  const isSaving = isCreating || isUpdating;

  /** 쓰던 글이 있는 칸을 빼도 되는지 묻는 중인 값. */
  const [unconfirmed, setUnconfirmed] = useState<{
    values: SaveBookNoteTemplateFormValues;
    lostLabels: string;
  } | null>(null);

  // 버튼이 꺼지기 전에 연달아 누르면 같은 기록법이 두 개 생긴다.
  const isSavingRef = useRef(false);

  // 저장하는 사이 다른 화면으로 떠났으면 결과를 알리지 않는다. 알리면 호출부가 되돌아온다.
  const isMountedRef = useRef(false);
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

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

  const request = async (values: SaveBookNoteTemplateFormValues) => {
    if (!template) {
      return await createTemplate(toCreateBookNoteTemplateRequest(values));
    }

    const payload = toUpdateBookNoteTemplateRequest(values, template);
    return payload
      ? await updateTemplate({ id: template.id, payload })
      : template;
  };

  const save = async (values: SaveBookNoteTemplateFormValues) => {
    if (isSavingRef.current) return;
    isSavingRef.current = true;

    let saved: CustomBookNoteTemplate;
    try {
      saved = await request(values);
    } catch (error) {
      if (isAPIError(error) && error.isCanceled) return;

      setError("root", { message: getSaveBookNoteTemplateErrorMessage(error) });
      return;
    } finally {
      isSavingRef.current = false;
    }

    if (isMountedRef.current) onSaved(saved);
  };

  const submit = async (values: SaveBookNoteTemplateFormValues) => {
    const keptKeys = values.sections.map(({ sectionKey }) => sectionKey);
    const lost = (template?.sections ?? []).filter(
      ({ key }) => unsavedKeys.includes(key) && !keptKeys.includes(key),
    );

    if (lost.length > 0) {
      setUnconfirmed({
        values,
        lostLabels: lost.map(({ label }) => `'${label}'`).join(", "),
      });
      return;
    }

    await save(values);
  };

  const confirmRemoval = async () => {
    if (!unconfirmed) return;

    setUnconfirmed(null);
    await save(unconfirmed.values);
  };

  const submitLabel = template ? "저장" : "만들기";
  const savingLabel = template ? "저장 중…" : "만드는 중…";

  return (
    <>
      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => handleSubmit(submit)(event)}
        noValidate
      >
        <div className="flex flex-col gap-7">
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
        </div>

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
            {isSaving ? savingLabel : submitLabel}
          </Button>
        </DialogFooter>
      </form>

      <AlertDialog
        open={unconfirmed !== null}
        onOpenChange={(open) => {
          if (!open) setUnconfirmed(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>쓰던 글이 있는 칸을 뺄까요?</AlertDialogTitle>
            <AlertDialogDescription>
              {unconfirmed?.lostLabels} 칸에 쓰던 글은 아직 저장하지 않아
              사라져요. 되돌릴 수 없어요.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>취소</AlertDialogCancel>
            {/* 저장이 실패하면 폼 하단에 안내한다. 확인 창은 먼저 닫는다. */}
            <AlertDialogAction onClick={confirmRemoval}>
              빼고 저장
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
