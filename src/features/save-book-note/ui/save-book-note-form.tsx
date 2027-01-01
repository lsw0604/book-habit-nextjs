"use client";

import { ImportIcon, PlusIcon } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Controller, useWatch } from "react-hook-form";

import {
  CUSTOM_BOOK_NOTE_TEMPLATE_LIMIT_MESSAGE,
  CUSTOM_BOOK_NOTE_TEMPLATE_MAX_COUNT,
  getBookNoteTemplateId,
  useFetchBookNoteTemplates,
  useFetchCustomBookNoteTemplates,
  type BookNote,
  type BookNoteTemplate,
  type BookNoteTemplateId,
  type BookNoteTemplateSection,
  type CustomBookNoteTemplate,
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
  FormTextarea,
  QueryState,
  Skeleton,
} from "@/shared/ui";

import { useSaveBookNote, useSaveBookNoteForm } from "../hooks";
import {
  getInitialTemplateId,
  getSaveBookNoteErrorMessage,
  toBookNoteTemplateOptions,
  toSaveBookNoteRequest,
} from "../lib";
import type { BookNoteMaterial, SaveBookNoteFormValues } from "../model";
import { MaterialPicker } from "./material-picker";
import { TemplateMenu } from "./template-menu";
import { TemplateSelect } from "./template-select";

const REMOVED_SECTION_HINT =
  "기록법에서 뺀 칸이에요. 비우고 저장하면 사라져요.";

interface SaveBookNoteFormProps {
  myBookId: number;
  /** `null`이면 처음 쓰는 것이다. */
  note: BookNote | null;
  /** 칸에 가져와 넣을 수 있는 글. 비었으면 가져오기 버튼을 보이지 않는다. */
  materials: readonly BookNoteMaterial[];
  /**
   * 내 기록법을 만들 창을 연다. 창은 이 폼 밖에서 그려야 한다. 안에 두면 창 안의 submit이
   * React 트리를 따라 올라와 쓰던 노트까지 저장한다.
   */
  onCreateTemplate: (context: {
    /** 만든 기록법을 이 폼에서 고른다. */
    select: (id: BookNoteTemplateId) => void;
  }) => void;
  /** 최신 내용의 내 기록법으로 수정 창을 연다. 창의 자리는 위와 같다. */
  onEditTemplate: (
    template: CustomBookNoteTemplate,
    /** `unsavedKeys`는 빼면 저장하지 않은 글이 사라지는 칸이다. */
    context: { unsavedKeys: string[] },
  ) => void;
  onDeleteTemplate: (
    template: CustomBookNoteTemplate,
    context: { hasUnsavedText: boolean },
  ) => void;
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
  const builtInQuery = useFetchBookNoteTemplates();
  const customQuery = useFetchCustomBookNoteTemplates();
  const builtIn = builtInQuery.data;
  const custom = customQuery.data;

  const isPending = builtInQuery.isPending || customQuery.isPending;
  // 내 기록법만 실패해도 폼을 열지 않는다. "없음"으로 보면 쓰던 기록법이 지운 것으로 보인다.
  const isUnavailable = !builtIn || builtIn.length === 0 || !custom;
  const refetch = () => {
    if (!builtIn) builtInQuery.refetch();
    if (!custom) customQuery.refetch();
  };

  return (
    <>
      <QueryState
        isPending={isPending}
        isError={isUnavailable}
        error={builtInQuery.error ?? customQuery.error}
        onRetry={refetch}
        errorTitle="기록법을 불러오지 못했어요"
        skeleton={<SaveBookNoteFormSkeleton />}
      >
        {isUnavailable ? null : (
          <SaveBookNoteFields
            {...props}
            builtIn={builtIn}
            custom={custom}
            refetchCustom={async () => {
              const { data, isSuccess } = await customQuery.refetch();
              return isSuccess ? data : null;
            }}
          />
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
  builtIn,
  custom,
  refetchCustom,
  onCreateTemplate,
  onEditTemplate,
  onDeleteTemplate,
  onSaved,
  onCancel,
}: SaveBookNoteFormProps & {
  builtIn: readonly BookNoteTemplate[];
  custom: readonly CustomBookNoteTemplate[];
  /** 실패하면 `null`. */
  refetchCustom: () => Promise<readonly CustomBookNoteTemplate[] | null>;
}) {
  // 쓰는 동안 노트를 다시 불러와도 폼을 열 때의 노트와 비교한다(`toSaveBookNoteRequest` 참고).
  const [note] = useState(latestNote);
  // 칸 구성은 최신 노트를 따른다. 폼을 연 채 기록법을 고치면 뺀 칸이 달라진다.
  const options = useMemo(
    () =>
      toBookNoteTemplateOptions({
        builtIn,
        custom,
        note: latestNote ?? note,
      }),
    [builtIn, custom, latestNote, note],
  );
  const {
    control,
    handleSubmit,
    setError,
    getValues,
    setValue,
    formState: { errors, isSubmitted },
  } = useSaveBookNoteForm(options, note);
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

  const isTemplateLimitReached =
    custom.length >= CUSTOM_BOOK_NOTE_TEMPLATE_MAX_COUNT;
  const [isLimitAsked, setIsLimitAsked] = useState(false);

  const createTemplate = () => {
    if (isTemplateLimitReached) {
      setIsLimitAsked(true);
      return;
    }
    // 만든 직후에는 목록이 아직 바뀌기 전이라 검사하지 않고 값만 바꾼다.
    onCreateTemplate({
      select: (id) => setValue("templateId", id, { shouldDirty: true }),
    });
  };

  const templateId = useWatch({ control, name: "templateId" });
  const template = options.find(({ id }) => id === templateId);

  // 고른 기록법이 지워지면 폼을 열 때의 기록법으로 돌아간다. 전에 있던 것이 없어졌을 때만
  // 옮긴다. 방금 만든 기록법은 목록보다 먼저 골라져 잠깐 목록에 없다.
  const knownIdsRef = useRef(new Set<BookNoteTemplateId>());
  useEffect(() => {
    const wasKnown = knownIdsRef.current.has(templateId);
    knownIdsRef.current = new Set(options.map(({ id }) => id));

    if (wasKnown && !knownIdsRef.current.has(templateId)) {
      setValue("templateId", getInitialTemplateId(options, note));
    }
  }, [options, templateId, note, setValue]);

  const selectedCustom = custom.find(
    ({ id }) => id === template?.customTemplateId,
  );
  const [isOpeningEditor, setIsOpeningEditor] = useState(false);
  const [hasEditorError, setHasEditorError] = useState(false);

  /** 기록법의 칸 가운데, 기록법에서 빼거나 지우면 쓰던 글이 사라지는 칸. */
  const findUnsavedKeys = ({ id, sections }: CustomBookNoteTemplate) => {
    const savedKeys =
      note?.customTemplate?.id === id
        ? note.sections
            .filter(({ content }) => content !== "")
            .map(({ key }) => key)
        : [];

    return sections
      .map(({ key }) => key)
      .filter(
        (key) =>
          !savedKeys.includes(key) && getValues(`contents.${key}`)?.trim(),
      );
  };

  // 서버는 보내지 않은 칸을 기록법에서 뺀다. 오래된 내용으로 저장하면 다른 곳에서 더한 칸이
  // 빠지므로 최신 내용을 받은 뒤에 연다.
  const editTemplate = async (id: number) => {
    setHasEditorError(false);
    setIsOpeningEditor(true);
    const latest = await refetchCustom();
    setIsOpeningEditor(false);

    if (!latest) {
      setHasEditorError(true);
      return;
    }
    const target = latest.find((candidate) => candidate.id === id);
    if (target) {
      onEditTemplate(target, { unsavedKeys: findUnsavedKeys(target) });
    }
  };

  const deleteTemplate = (target: CustomBookNoteTemplate) =>
    onDeleteTemplate(target, {
      // 이미 그 기록법으로 저장한 노트는 지운 뒤에도 계속 쓸 수 있다.
      hasUnsavedText:
        note?.customTemplate?.id !== target.id &&
        findUnsavedKeys(target).length > 0,
    });
  const writtenLabels =
    note?.sections
      .filter(({ content }) => content !== "")
      .map(({ label }) => `'${label}'`) ?? [];

  const save = async (values: SaveBookNoteFormValues) => {
    if (isSavingRef.current) return;

    const payload = toSaveBookNoteRequest(values, options, note);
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
        message: getSaveBookNoteErrorMessage(error, payload.template),
      });
      return;
    } finally {
      isSavingRef.current = false;
    }

    onSaved();
  };

  const submit = async (values: SaveBookNoteFormValues) => {
    // 서버는 기록법이 바뀌면 기존 칸을 모두 지운다.
    if (
      note &&
      getBookNoteTemplateId(note) !== values.templateId &&
      writtenLabels.length > 0
    ) {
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
            <div className="flex items-end gap-1">
              <Controller
                name="templateId"
                control={control}
                render={({ field }) => (
                  <TemplateSelect
                    id="book-note-template"
                    value={field.value}
                    options={options}
                    onChange={field.onChange}
                    disabled={isSaving}
                  />
                )}
              />
              {selectedCustom ? (
                <TemplateMenu
                  name={selectedCustom.name}
                  disabled={isSaving || isOpeningEditor}
                  onEdit={() => editTemplate(selectedCustom.id)}
                  onDelete={() => deleteTemplate(selectedCustom)}
                />
              ) : null}
            </div>
            {hasEditorError ? (
              <FieldError>
                기록법을 불러오지 못했어요. 다시 시도해주세요.
              </FieldError>
            ) : null}
            {template?.description ? (
              <p className="text-sm leading-normal text-muted-foreground">
                {template.description}
              </p>
            ) : null}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              // 글자의 왼쪽 끝을 선택 칸에 맞춘다.
              className="-ml-3 self-start"
              disabled={isSaving}
              onClick={createTemplate}
            >
              <PlusIcon />내 기록법 만들기
            </Button>
            {isLimitAsked && isTemplateLimitReached ? (
              <FieldError>{CUSTOM_BOOK_NOTE_TEMPLATE_LIMIT_MESSAGE}</FieldError>
            ) : null}
          </div>

          {template?.sections.map((section) => {
            const { key, label, prompt, placeholder, maxLength, removed } =
              section;
            const id = `book-note-${key}`;

            return (
              <Controller
                key={key}
                name={`contents.${key}`}
                control={control}
                render={({ field }) => (
                  <FormTextarea
                    id={id}
                    label={label}
                    hint={[prompt, removed && REMOVED_SECTION_HINT]
                      .filter(Boolean)
                      .join(" ")}
                    limit={maxLength}
                    placeholder={placeholder}
                    error={errors.contents?.[key]?.message}
                    footerSlot={
                      materials.length > 0 ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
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
                      ) : null
                    }
                    {...field}
                    value={field.value ?? ""}
                  />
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
              variant="secondary"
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
