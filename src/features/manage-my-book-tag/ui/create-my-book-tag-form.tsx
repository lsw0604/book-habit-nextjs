"use client";

import { useEffect, useRef, type KeyboardEvent } from "react";
import { Controller } from "react-hook-form";
import { useDebounceValue } from "usehooks-ts";

import type { MyBookTag } from "@/entities/my-book-tag";
import { isAPIError } from "@/shared/api";
import { Button, FieldError, FormInput, Label } from "@/shared/ui";

import { useCreateMyBookTag, useCreateMyBookTagForm } from "../hooks";
import { getCreateMyBookTagErrorMessage } from "../lib";
import { TagSuggestions } from "./tag-suggestions";

const INPUT_ID = "my-book-tag-value";
const SEARCH_DELAY_MS = 300;
/** 한글 입력기가 처리 중인 키에 브라우저가 붙이는 `keyCode`. */
const IME_KEY_CODE = 229;

interface CreateMyBookTagFormProps {
  myBookId: number;
  attachedTags: readonly MyBookTag[];
}

/** 태그를 직접 입력하거나 추천에서 골라 붙인다. */
export function CreateMyBookTagForm({
  myBookId,
  attachedTags,
}: CreateMyBookTagFormProps) {
  const {
    control,
    handleSubmit,
    setError,
    clearErrors,
    setFocus,
    resetForm,
    formState: { errors },
  } = useCreateMyBookTagForm();
  const { mutateAsync: createMyBookTag, isPending } = useCreateMyBookTag();
  const [searchQuery, setSearchQuery] = useDebounceValue("", SEARCH_DELAY_MS);
  // 버튼이 꺼지기 전의 두 번째 클릭을 막는다. 추가 버튼과 추천이 함께 쓴다.
  const isSavingRef = useRef(false);

  // "이미 붙인 태그예요."가 뜬 채로 그 태그를 떼면 틀린 안내가 된다.
  useEffect(() => {
    clearErrors("root");
  }, [attachedTags, clearErrors]);

  const search = (value: string) => {
    const query = value.trim();
    setSearchQuery(query);
    // 비웠을 때도 기다리면 지난 추천이 남고, 이어서 입력할 때 지난 검색어로 조회한다.
    if (query === "") setSearchQuery.flush();
  };

  const save = async (tagValue: string) => {
    if (isSavingRef.current) return;
    isSavingRef.current = true;
    clearErrors();

    try {
      await createMyBookTag({ myBookId, tagValue });
    } catch (error) {
      if (isAPIError(error) && error.isCanceled) return;

      setError("root", { message: getCreateMyBookTagErrorMessage(error) });
      return;
    } finally {
      isSavingRef.current = false;
    }

    // 누른 추천 버튼이 사라지면 포커스를 잃는다. 태그는 이어서 붙이는 일이 많다.
    setFocus("tagValue");
    resetForm();
    search("");
  };

  /**
   * 조합 중인 Enter는 글자를 확정하는 키다. 제출하면 마지막 글자가 빠지거나 겹친다.
   *
   * Safari는 조합을 끝낸 뒤에 keydown을 보내 `isComposing`이 이미 false다. 이때도
   * `keyCode`는 229라서 함께 본다.
   */
  const blockComposingEnter = (event: KeyboardEvent<HTMLInputElement>) => {
    const isComposing =
      event.nativeEvent.isComposing || event.keyCode === IME_KEY_CODE;

    if (event.key === "Enter" && isComposing) {
      event.preventDefault();
    }
  };

  return (
    <form
      onSubmit={(event) =>
        handleSubmit(({ tagValue }) => save(tagValue))(event)
      }
      noValidate
      className="flex flex-col gap-2"
    >
      <Label htmlFor={INPUT_ID}>태그 추가</Label>
      <div className="flex items-start gap-2">
        <Controller
          name="tagValue"
          control={control}
          render={({ field }) => (
            <FormInput
              {...field}
              id={INPUT_ID}
              autoComplete="off"
              className="min-w-0 flex-1"
              // 저장 중에 고친 값은 성공하면서 함께 지워진다. 포커스는 잃지 않게 disabled로 막지 않는다.
              readOnly={isPending}
              error={errors.tagValue?.message}
              onChange={(event) => {
                field.onChange(event);
                clearErrors("root");
                search(event.target.value);
              }}
              onKeyDown={blockComposingEnter}
            />
          )}
        />
        <Button type="submit" variant="secondary" disabled={isPending}>
          {isPending ? "추가 중…" : "추가"}
        </Button>
      </div>

      {errors.root && (
        <FieldError className="whitespace-pre-line">
          {errors.root.message}
        </FieldError>
      )}

      {searchQuery !== "" && (
        <TagSuggestions
          query={searchQuery}
          attachedTags={attachedTags}
          disabled={isPending}
          onSelect={save}
        />
      )}
    </form>
  );
}
