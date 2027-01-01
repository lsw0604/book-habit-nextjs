"use client";

import { PlusIcon } from "lucide-react";
import { Fragment, useEffect, useRef, useState } from "react";
import { useFieldArray, type FieldErrors } from "react-hook-form";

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
  type SectionSuggestion,
} from "../lib";
import {
  BOOK_NOTE_TEMPLATE_MAX_SECTIONS,
  type SaveBookNoteTemplateFormInput,
  type SaveBookNoteTemplateFormValues,
} from "../model";
import { SectionSuggestions } from "./section-suggestions";
import { SortableSections } from "./sortable-sections";
import { TemplateSectionItem } from "./template-section-item";
import { UnderlinedInput } from "./underlined-input";

const REMOVED_MESSAGE_ID = "template-removed-section";

interface SaveBookNoteTemplateFormProps {
  /** 있으면 수정, 없으면 만들기. */
  template?: CustomBookNoteTemplate;
  /** 빼면 저장하지 않은 글이 사라지는 칸의 `key`. */
  unsavedKeys?: readonly string[];
  onSaved: (template: CustomBookNoteTemplate) => void;
  onCancel: () => void;
}

/**
 * 내 기록법을 만들고 고치는 폼. 칸은 한 번에 하나만 열어 고치고, 나머지는 행으로 접어 둔다.
 * 칸이 열 개까지 늘어 창이 아니라 페이지에 둔다.
 */
export function SaveBookNoteTemplateForm({
  template,
  unsavedKeys = [],
  onSaved,
  onCancel,
}: SaveBookNoteTemplateFormProps) {
  const {
    control,
    register,
    getValues,
    handleSubmit,
    setError,
    formState: { errors },
  } = useSaveBookNoteTemplateForm(template);
  const { fields, append, insert, move, remove, update } = useFieldArray({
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
  const undoRef = useRef<HTMLButtonElement>(null);
  /** 마지막에 뺀 칸. 그 자리에서 되돌릴 수 있다. */
  const [removed, setRemoved] = useState<{
    index: number;
    section: SaveBookNoteTemplateFormInput["sections"][number];
  } | null>(null);
  /** 입력칸을 열어 둔 칸의 순서. 칸이 여럿인 기록법을 고칠 때는 모두 접어 전체를 먼저 보인다. */
  const [openIndex, setOpenIndex] = useState<number | null>(
    fields.length > 1 ? null : 0,
  );
  /** 칸을 여닫거나 뺀 뒤 포커스를 옮길 곳. 숫자는 칸의 순서다. */
  const nextFocusRef = useRef<"undo" | number | null>(null);

  useEffect(() => {
    const next = nextFocusRef.current;
    if (next === null) return;
    nextFocusRef.current = null;

    if (next === "undo") {
      undoRef.current?.focus();
      return;
    }
    const items = listRef.current?.querySelectorAll(
      "[data-slot=template-section]",
    );
    const item = items?.[Math.min(next, items.length - 1)];
    const target =
      item?.querySelector<HTMLElement>("[aria-invalid=true]") ??
      item?.querySelector<HTMLElement>("input, [data-slot=section-row]");
    target?.focus();
    // 포커스만 옮기면 입력칸까지만 보이고 칸의 아래쪽이 화면 밖에 남는다.
    item?.scrollIntoView?.({ block: "nearest" });
  }, [fields, openIndex]);

  const openSection = (index: number) => {
    nextFocusRef.current = index;
    setOpenIndex(index);
  };

  const closeSection = (index: number) => {
    nextFocusRef.current = index;
    setOpenIndex(null);
  };

  /** 옮기거나 담은 결과. 포커스는 그대로이고 목록만 바뀌므로 낭독기에 알린다. */
  const [listMessage, setListMessage] = useState("");

  const moveSection = (from: number, to: number) => {
    const label = getValues(`sections.${from}.label`).trim();

    move(from, to);
    setOpenIndex((open) => {
      if (open === null) return null;
      if (open === from) return to;
      if (from < open && open <= to) return open - 1;
      if (to <= open && open < from) return open + 1;
      return open;
    });
    setListMessage(
      `${label ? `'${label}'` : "이름 없는"} 칸을 ${to + 1}번째로 옮겼어요`,
    );
  };

  const addSection = () => {
    append(EMPTY_SECTION, { shouldFocus: false });
    openSection(fields.length);
  };

  /** 여러 개를 이어서 담을 수 있게 열지 않는다. */
  const addSuggestion = (suggestion: SectionSuggestion) => {
    const section = { ...suggestion, sectionKey: null };
    // 비어 있는 새 칸을 두고 뒤에 붙이면, 그 빈 칸 때문에 저장이 막힌다.
    const emptyIndex = getValues("sections").findIndex(
      ({ sectionKey, label, prompt }) =>
        sectionKey === null && !label.trim() && !prompt.trim(),
    );

    if (emptyIndex >= 0) {
      update(emptyIndex, section);
      setOpenIndex((open) => (open === emptyIndex ? null : open));
    } else {
      append(section, { shouldFocus: false });
      // 마지막 자리를 채우면 누르던 추천 칸이 사라진다.
      if (fields.length + 1 === BOOK_NOTE_TEMPLATE_MAX_SECTIONS) {
        nextFocusRef.current = fields.length;
      }
    }
    setListMessage(`'${suggestion.label}' 칸을 담았어요`);
  };

  /** 빼기 버튼은 열린 칸에만 있어, 빼면 열린 칸이 없다. */
  const removeSection = (index: number) => {
    const section = getValues(`sections.${index}`);
    const isEmpty = !section.label.trim() && !section.prompt.trim();

    nextFocusRef.current = isEmpty ? index : "undo";
    setRemoved(isEmpty ? null : { index, section });
    setOpenIndex(null);
    remove(index);
  };

  const undoRemove = () => {
    if (!removed) return;

    const index = Math.min(removed.index, fields.length);
    setRemoved(null);
    // `sectionKey`까지 되살린다. 없으면 서버가 새 칸으로 보고 그 칸에 쓴 글과 끊긴다.
    insert(index, removed.section, { shouldFocus: false });
    openSection(index);
  };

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

  /** 접힌 칸에는 고칠 입력칸이 없다. 잘못된 첫 칸을 연다. */
  const openInvalidSection = ({
    name,
    sections,
  }: FieldErrors<SaveBookNoteTemplateFormInput>) => {
    const index = fields.findIndex((_, index) => sections?.[index]);
    if (index < 0 || index === openIndex) return;

    setOpenIndex(index);
    // 이름도 잘못됐으면 react-hook-form이 이름으로 데려간다.
    if (!name) nextFocusRef.current = index;
  };

  const confirmRemoval = async () => {
    if (!unconfirmed) return;

    setUnconfirmed(null);
    await save(unconfirmed.values);
  };

  const isFull = fields.length >= BOOK_NOTE_TEMPLATE_MAX_SECTIONS;
  const removedRowIndex = removed && Math.min(removed.index, fields.length);
  const removedRow = removed ? (
    <li className="my-2 flex min-h-11 items-center justify-between gap-3 rounded-lg bg-muted py-1 pr-1 pl-3.5 text-sm leading-normal text-foreground-variant">
      <span id={REMOVED_MESSAGE_ID} className="min-w-0 wrap-break-word">
        {removed.section.label.trim()
          ? `'${removed.section.label.trim()}' 칸을 뺐어요`
          : "이름 없는 칸을 뺐어요"}
        {isFull
          ? `. 칸이 ${BOOK_NOTE_TEMPLATE_MAX_SECTIONS}개라 되돌릴 수 없어요.`
          : null}
      </span>
      {isFull ? null : (
        <Button
          ref={undoRef}
          type="button"
          variant="ghost"
          size="sm"
          className="text-primary hover:text-primary"
          aria-describedby={REMOVED_MESSAGE_ID}
          disabled={isSaving}
          onClick={undoRemove}
        >
          되돌리기
        </Button>
      )}
    </li>
  ) : null;

  const submitLabel = template ? "저장" : "만들기";
  const savingLabel = template ? "저장 중…" : "만드는 중…";

  return (
    <>
      <form
        // `relative`가 없으면 아래의 `sr-only` 알림이 스크롤 영역 밖에 놓여 페이지가 그만큼 더 길어진다.
        className="relative flex flex-col gap-7"
        onSubmit={(event) => handleSubmit(submit, openInvalidSection)(event)}
        noValidate
      >
        <div className="flex flex-col gap-6">
          <div>
            <UnderlinedInput
              id="template-name"
              aria-label="이름"
              error={errors.name?.message}
              placeholder="기록법 이름"
              className="h-12 text-2xl font-bold tracking-[-0.02em] text-title"
              {...register("name")}
            />
            {template ? (
              <p className="mt-2 text-sm leading-normal text-foreground-variant">
                이 기록법으로 쓴 다른 노트에도 바로 반영돼요.
              </p>
            ) : null}
          </div>

          <div role="group" aria-label="칸">
            <SortableSections
              ids={fields.map(({ id }) => id)}
              onMove={moveSection}
            >
              <ul ref={listRef} className="flex flex-col">
                {fields.map((field, index) => (
                  <Fragment key={field.id}>
                    {index === removedRowIndex ? removedRow : null}
                    <TemplateSectionItem
                      id={field.id}
                      index={index}
                      count={fields.length}
                      isOpen={index === openIndex}
                      control={control}
                      register={register}
                      errors={errors.sections?.[index]}
                      disabled={isSaving}
                      onOpen={() => openSection(index)}
                      onClose={() => closeSection(index)}
                      onMove={(to) => moveSection(index, to)}
                      onRemove={() => removeSection(index)}
                    />
                  </Fragment>
                ))}
                {removedRowIndex === fields.length ? removedRow : null}
              </ul>
            </SortableSections>
            <p aria-live="polite" className="sr-only">
              {listMessage}
            </p>

            <div className="mt-4 flex min-h-8 items-center justify-between gap-4 text-[0.8125rem] leading-5 text-muted-foreground">
              {!isFull ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="-ml-3 text-foreground"
                  disabled={isSaving}
                  onClick={addSection}
                >
                  <PlusIcon />칸 추가
                </Button>
              ) : (
                <p>
                  칸은 {BOOK_NOTE_TEMPLATE_MAX_SECTIONS}개까지 만들 수 있어요.
                </p>
              )}
              <span className="shrink-0 tabular-nums">
                {fields.length} / {BOOK_NOTE_TEMPLATE_MAX_SECTIONS}
              </span>
            </div>
            {isFull ? null : (
              <SectionSuggestions
                control={control}
                disabled={isSaving}
                onPick={addSuggestion}
              />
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
