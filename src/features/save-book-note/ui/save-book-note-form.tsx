"use client";

import { ImportIcon } from "lucide-react";
import { useRef, useState } from "react";
import { Controller, useWatch } from "react-hook-form";

import {
  useFetchBookNoteTemplates,
  type BookNote,
  type BookNoteTemplate,
  type BookNoteTemplateSection,
} from "@/entities/book-note";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  FieldError,
  FieldGroup,
  FormSelect,
  Label,
  QueryState,
  Skeleton,
  Textarea,
} from "@/shared/ui";

import { useSaveBookNote, useSaveBookNoteForm } from "../hooks";
import { toSaveBookNoteRequest } from "../lib";
import type { BookNoteMaterial, SaveBookNoteFormValues } from "../model";
import { MaterialPicker } from "./material-picker";

interface SaveBookNoteFormProps {
  myBookId: number;
  /** `null`이면 처음 쓰는 것이다. */
  note: BookNote | null;
  /** 칸에 가져와 넣을 수 있는 글. 비었으면 가져오기 버튼을 보이지 않는다. */
  materials: readonly BookNoteMaterial[];
  onSaved: () => void;
  onCancel: () => void;
}

/**
 * 독서 노트 작성·수정 폼.
 *
 * 다른 폼과 달리 `Dialog`에 담지 않고 노트 자리에 펼쳐 쓴다. 길게 쓰는 글이라 ESC 한 번에
 * 닫히는 창에 두면 잃기 쉽다.
 */
export function SaveBookNoteForm(props: SaveBookNoteFormProps) {
  const {
    data: templates,
    error,
    isPending,
    refetch,
  } = useFetchBookNoteTemplates();
  const isUnavailable = !templates || templates.length === 0;

  return (
    <>
      <QueryState
        isPending={isPending}
        isError={isUnavailable}
        error={error}
        onRetry={refetch}
        errorTitle="기록법을 불러오지 못했어요"
        skeleton={<SaveBookNoteFormSkeleton />}
      >
        {isUnavailable ? null : (
          <SaveBookNoteFields {...props} templates={templates} />
        )}
      </QueryState>
      {/* 기록법을 못 받으면 폼이 없어 취소 버튼도 없다. 보던 노트로 돌아갈 길을 남긴다. */}
      {!isPending && isUnavailable ? (
        <Button variant="ghost" size="sm" onClick={props.onCancel}>
          취소
        </Button>
      ) : null}
    </>
  );
}

interface PickerState {
  isOpen: boolean;
  /** 열 때마다 1씩 는다. 창이 사라지기 전에 다시 열어도 앞의 선택이 남지 않게 한다. */
  openCount: number;
  /** 가져온 글을 넣을 칸. */
  section?: BookNoteTemplateSection;
  /** 창을 열 때 그 칸에 쓰여 있던 글. */
  text?: string;
}

function SaveBookNoteFields({
  myBookId,
  note: latestNote,
  materials,
  templates,
  onSaved,
  onCancel,
}: SaveBookNoteFormProps & { templates: readonly BookNoteTemplate[] }) {
  // 쓰는 동안 노트를 다시 불러와도 폼을 열 때의 노트와 비교한다(`toSaveBookNoteRequest` 참고).
  const [note] = useState(latestNote);
  const {
    control,
    handleSubmit,
    setError,
    getValues,
    setValue,
    formState: { errors, isSubmitted },
  } = useSaveBookNoteForm(templates, note);
  const { mutateAsync: saveBookNote, isPending: isSaving } = useSaveBookNote();

  /** 기록법을 바꿔 저장해도 되는지 묻는 중인 값. */
  const [unconfirmed, setUnconfirmed] = useState<SaveBookNoteFormValues | null>(
    null,
  );
  const [picker, setPicker] = useState<PickerState>({
    isOpen: false,
    openCount: 0,
  });
  // `section`은 남겨 둔다. 함께 비우면 창이 사라지는 동안 내용이 먼저 없어진다.
  const closePicker = () => setPicker((prev) => ({ ...prev, isOpen: false }));

  // 버튼이 꺼지기 전에 연달아 눌러도 한 번만 보낸다.
  const isSavingRef = useRef(false);

  const templateKey = useWatch({ control, name: "template" });
  const template = templates.find(
    (candidate) => candidate.template === templateKey,
  );
  const writtenLabels =
    note?.sections
      .filter(({ content }) => content !== "")
      .map(({ label }) => `'${label}'`) ?? [];

  const save = async (values: SaveBookNoteFormValues) => {
    if (isSavingRef.current) return;

    const payload = toSaveBookNoteRequest(values, templates, note);
    if (!payload) {
      onSaved();
      return;
    }

    isSavingRef.current = true;
    try {
      await saveBookNote({ myBookId, payload });
    } catch (error) {
      if (isAPIError(error) && error.isCanceled) return;

      setError("root", {
        message: isAPIError(error)
          ? error.userMessage
          : "노트를 저장하지 못했어요.",
      });
      return;
    } finally {
      isSavingRef.current = false;
    }

    onSaved();
  };

  const submit = async (values: SaveBookNoteFormValues) => {
    // 서버는 기록법이 바뀌면 기존 칸을 모두 지운다.
    if (note && note.template !== values.template && writtenLabels.length > 0) {
      setUnconfirmed(values);
      return;
    }

    await save(values);
  };

  const confirmTemplateChange = async () => {
    if (!unconfirmed) return;

    setUnconfirmed(null);
    await save(unconfirmed);
  };

  return (
    <>
      <form onSubmit={(event) => handleSubmit(submit)(event)} noValidate>
        <FieldGroup>
          <div className="flex flex-col gap-2">
            <Controller
              name="template"
              control={control}
              render={({ field }) => (
                <FormSelect
                  id="book-note-template"
                  label="기록법"
                  value={field.value}
                  onChange={(value) => value !== null && field.onChange(value)}
                  options={templates.map(({ template, name }) => ({
                    value: template,
                    label: name,
                  }))}
                  disabled={isSaving}
                />
              )}
            />
            <p className="text-sm leading-normal text-muted-foreground">
              {template?.description}
            </p>
          </div>

          {template?.sections.map((section) => {
            const { key, label, prompt, placeholder } = section;
            const id = `book-note-${key}`;
            const errorMessage = errors.contents?.[key]?.message;

            return (
              <Controller
                key={key}
                name={`contents.${key}`}
                control={control}
                render={({ field }) => (
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <Label htmlFor={id}>{label}</Label>
                      {materials.length > 0 ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="-my-3 -mr-4 min-h-11"
                          aria-label={`${label}에 가져오기`}
                          disabled={isSaving}
                          onClick={() =>
                            setPicker(({ openCount }) => ({
                              isOpen: true,
                              openCount: openCount + 1,
                              section,
                              text: getValues(`contents.${key}`),
                            }))
                          }
                        >
                          <ImportIcon />
                          가져오기
                        </Button>
                      ) : null}
                    </div>
                    <p
                      id={`${id}-prompt`}
                      className="text-sm leading-normal text-muted-foreground"
                    >
                      {prompt}
                    </p>
                    <Textarea
                      id={id}
                      className="min-h-28"
                      placeholder={placeholder}
                      aria-invalid={!!errorMessage}
                      aria-describedby={
                        errorMessage
                          ? `${id}-prompt ${id}-error`
                          : `${id}-prompt`
                      }
                      {...field}
                    />
                    {errorMessage && (
                      <FieldError id={`${id}-error`}>{errorMessage}</FieldError>
                    )}
                  </div>
                )}
              />
            );
          })}

          {errors.root && (
            <FieldError className="whitespace-pre-line">
              {errors.root.message}
            </FieldError>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isSaving}
            >
              취소
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? "저장 중…" : "저장"}
            </Button>
          </DialogFooter>
        </FieldGroup>
      </form>

      <Dialog
        open={picker.isOpen}
        onOpenChange={(open) => {
          if (!open) closePicker();
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>모아 둔 글 가져오기</DialogTitle>
            <DialogDescription>
              {`'${picker.section?.label}' 칸에 복사해 넣어요. 넣은 뒤 고쳐 써도 원래 글은 그대로예요.`}
            </DialogDescription>
          </DialogHeader>
          {picker.section ? (
            <MaterialPicker
              key={picker.openCount}
              materials={materials}
              text={picker.text ?? ""}
              maxLength={picker.section.maxLength}
              onInsert={(text) => {
                setValue(`contents.${picker.section?.key}`, text, {
                  shouldDirty: true,
                  // 저장을 눌러 본 뒤라면 "한 칸 이상 적어주세요" 같은 안내를 바로 지운다.
                  shouldValidate: isSubmitted,
                });
                closePicker();
              }}
              onCancel={closePicker}
            />
          ) : null}
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={unconfirmed !== null}
        onOpenChange={(open) => {
          if (!open) setUnconfirmed(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>기록법을 바꿀까요?</AlertDialogTitle>
            <AlertDialogDescription>
              지금 노트에 쓴 {writtenLabels.join(", ")}의 내용이 삭제됩니다.
              되돌릴 수 없어요.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>취소</AlertDialogCancel>
            {/* 저장이 실패하면 폼 하단에 안내한다. 창은 먼저 닫는다. */}
            <AlertDialogAction onClick={confirmTemplateChange}>
              바꾸고 저장
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

function SaveBookNoteFormSkeleton() {
  return (
    <div
      aria-busy
      aria-label="기록법을 불러오는 중"
      className="flex flex-col gap-4"
    >
      <Skeleton className="h-11.5 w-full" />
      <Skeleton className="h-28 w-full" />
      <Skeleton className="h-28 w-full" />
    </div>
  );
}
