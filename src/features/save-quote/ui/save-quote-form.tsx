"use client";

import { useRef } from "react";
import { Controller } from "react-hook-form";

import type { Quote } from "@/entities/quote";
import { isAPIError } from "@/shared/api";
import {
  Button,
  DialogFooter,
  FieldError,
  FieldGroup,
  FormInput,
  Label,
  Textarea,
  useDialogCloseLock,
} from "@/shared/ui";

import { useCreateQuote, useSaveQuoteForm, useUpdateQuote } from "../hooks";
import type { SaveQuoteFormValues } from "../model";

interface SaveQuoteFormProps {
  myBook: { id: number; currentPage: number; totalPage: number | null };
  /** 있으면 수정, 없으면 작성. */
  quote?: Quote;
  onSaved: () => void;
  onCancel: () => void;
}

/** 인용구 작성·수정 폼. `Dialog` 안에 넣어 쓴다. */
export function SaveQuoteForm({
  myBook,
  quote,
  onSaved,
  onCancel,
}: SaveQuoteFormProps) {
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useSaveQuoteForm({ ...myBook, quote });
  const { mutateAsync: createQuote, isPending: isCreating } = useCreateQuote();
  const { mutateAsync: updateQuote, isPending: isUpdating } = useUpdateQuote();
  const isSaving = isCreating || isUpdating;

  // 버튼이 꺼지기 전에 연달아 누르면 같은 인용구가 두 개 생긴다.
  const isSavingRef = useRef(false);

  // 저장 중에 창이 닫히면 실패해도 안내를 볼 수 없다.
  useDialogCloseLock(isSaving);

  const save = async (values: SaveQuoteFormValues) => {
    if (isSavingRef.current) return;
    isSavingRef.current = true;

    try {
      if (quote) {
        await updateQuote({
          id: quote.id,
          myBookId: myBook.id,
          payload: values,
        });
      } else {
        await createQuote({ myBookId: myBook.id, ...values });
      }
    } catch (error) {
      if (isAPIError(error) && error.isCanceled) return;

      setError("root", {
        message: isAPIError(error)
          ? error.userMessage
          : "인용구를 저장하지 못했어요.",
      });
      return;
    } finally {
      isSavingRef.current = false;
    }

    onSaved();
  };

  return (
    <form onSubmit={(event) => handleSubmit(save)(event)} noValidate>
      <FieldGroup>
        <Controller
          name="content"
          control={control}
          render={({ field }) => (
            <div className="flex flex-col gap-2">
              <Label htmlFor="quote-content">문장</Label>
              <Textarea
                id="quote-content"
                className="min-h-28"
                aria-invalid={!!errors.content}
                aria-describedby={
                  errors.content ? "quote-content-error" : undefined
                }
                {...field}
              />
              {errors.content && (
                <FieldError id="quote-content-error">
                  {errors.content.message}
                </FieldError>
              )}
            </div>
          )}
        />

        <Controller
          name="page"
          control={control}
          render={({ field }) => (
            <FormInput
              id="quote-page"
              label="쪽"
              inputMode="numeric"
              error={errors.page?.message}
              {...field}
            />
          )}
        />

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
  );
}
