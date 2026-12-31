"use client";

import { useRef, useState } from "react";
import { Controller } from "react-hook-form";

import { Gender, type User } from "@/entities/user";
import { isAPIError } from "@/shared/api";
import {
  Button,
  DialogBody,
  DialogFooter,
  DialogForm,
  FieldError,
  FieldGroup,
  FormInput,
  InputDatepicker,
  Label,
  RadioGroup,
  RadioGroupItem,
  useDialogCloseLock,
} from "@/shared/ui";

import { useUpdateProfile, useUpdateProfileForm } from "../hooks";
import { toFormInput, toUpdateProfileRequest } from "../lib";
import type { UpdateProfileInput } from "../model";

interface UpdateProfileFormProps {
  user: User;
  onSaved: () => void;
}

const GENDER_OPTIONS = [
  { value: Gender.MALE, label: "남성" },
  { value: Gender.FEMALE, label: "여성" },
];

/** 이름·생년월일·성별 수정 폼. 제목은 폼을 놓는 쪽이 붙인다. */
export function UpdateProfileForm({ user, onSaved }: UpdateProfileFormProps) {
  // 화면에 계속 떠 있는 폼이라, 저장한 값이 다음 저장의 "처음 값"이 된다.
  const [initial, setInitial] = useState(() => toFormInput(user));
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useUpdateProfileForm(initial);
  const { mutateAsync: updateProfile, isPending: isSaving } =
    useUpdateProfile();
  const birthdayInputRef = useRef<HTMLInputElement>(null);

  // 저장 중에 창이 닫히면 실패해도 안내를 볼 수 없다.
  useDialogCloseLock(isSaving);

  // 버튼이 꺼지기 전에 연달아 누른 두 번째 제출을 막는다.
  const isSavingRef = useRef(false);

  const save = async (values: UpdateProfileInput) => {
    if (isSavingRef.current) return;

    // 덜 쳤거나 틀린 날짜는 폼에 `null`로 들어와, 그대로 두면 친 값을 버리고 저장했다고 한다.
    // 무엇이 틀렸는지는 입력칸이 안다. 포커스를 뗄 때 보여주므로 한 번 뗐다가 되돌린다.
    const birthdayInput = birthdayInputRef.current;
    if (values.birthday === null && birthdayInput?.value) {
      birthdayInput.blur();
      birthdayInput.focus();
      return;
    }

    const payload = toUpdateProfileRequest(values, initial);
    if (Object.keys(payload).length === 0) {
      onSaved();
      return;
    }

    isSavingRef.current = true;

    try {
      await updateProfile({ id: user.id, payload });
    } catch (error) {
      if (isAPIError(error) && error.isCanceled) return;

      setError("root", {
        message: isAPIError(error)
          ? error.userMessage
          : "프로필을 저장하지 못했어요.",
      });
      return;
    } finally {
      isSavingRef.current = false;
    }

    setInitial(values);
    onSaved();
  };

  return (
    <DialogForm onSubmit={(event) => handleSubmit(save)(event)} noValidate>
      <DialogBody>
        <FieldGroup>
          <Controller
            name="name"
            control={control}
            render={({ field }) => (
              <FormInput
                id="update-profile-name"
                label="이름"
                autoComplete="name"
                error={errors.name?.message}
                {...field}
              />
            )}
          />

          <Controller
            name="birthday"
            control={control}
            render={({ field }) => (
              <div className="flex flex-col gap-2">
                <Label htmlFor="update-profile-birthday">
                  생년월일 <OptionalMark />
                </Label>
                <InputDatepicker
                  ref={(node) => {
                    field.ref(node);
                    birthdayInputRef.current = node;
                  }}
                  id="update-profile-birthday"
                  value={field.value ?? undefined}
                  onChange={(value) => field.onChange(value ?? null)}
                  toDate={new Date()}
                  error={errors.birthday?.message}
                />
              </div>
            )}
          />

          <Controller
            name="gender"
            control={control}
            render={({ field }) => (
              <div className="flex flex-col gap-2">
                {/* 칸 하나가 아니라 묶음의 이름이라 `Label`을 쓰지 않는다. */}
                <span
                  id="update-profile-gender"
                  className="flex items-center gap-2 text-[0.8125rem] leading-none font-semibold"
                >
                  성별 <OptionalMark />
                </span>
                <p
                  id="update-profile-gender-description"
                  className="text-[0.8125rem] leading-normal text-muted-foreground"
                >
                  다른 사람에게 보이지 않아요.
                </p>
                <RadioGroup
                  aria-labelledby="update-profile-gender"
                  aria-describedby="update-profile-gender-description"
                  value={field.value}
                  onValueChange={field.onChange}
                  className="grid-flow-col justify-start gap-6"
                >
                  {GENDER_OPTIONS.map(({ value, label }) => (
                    <div key={value} className="flex items-center">
                      <RadioGroupItem
                        id={`update-profile-gender-${value}`}
                        value={value}
                      />
                      <Label
                        htmlFor={`update-profile-gender-${value}`}
                        className="min-h-11 pl-2"
                      >
                        {label}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
                {errors.gender?.message && (
                  <FieldError>{errors.gender.message}</FieldError>
                )}
              </div>
            )}
          />
        </FieldGroup>
      </DialogBody>

      {errors.root && (
        <FieldError className="whitespace-pre-line">
          {errors.root.message}
        </FieldError>
      )}

      <DialogFooter>
        <Button type="submit" disabled={isSaving}>
          {isSaving ? "저장 중…" : "저장"}
        </Button>
      </DialogFooter>
    </DialogForm>
  );
}

function OptionalMark() {
  return <span className="font-normal text-muted-foreground">선택</span>;
}
