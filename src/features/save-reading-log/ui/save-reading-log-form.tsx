"use client";

import { useRef, type ReactNode } from "react";
import { Controller, useWatch, type Control } from "react-hook-form";

import type { ReadingLogSummary } from "@/entities/reading-log";
import { isAPIError } from "@/shared/api";
import { formatMinutes } from "@/shared/lib";
import {
  Button,
  DialogBody,
  DialogFooter,
  DialogForm,
  FieldError,
  FieldGroup,
  FieldLegend,
  FieldSet,
  FormInput,
  FormTextarea,
  InputDatepicker,
  InputTimepicker,
  useDialogCloseLock,
} from "@/shared/ui";

import {
  useCreateReadingLog,
  useSaveReadingLogForm,
  useUpdateReadingLog,
} from "../hooks";
import {
  describeReadingPages,
  describeStartPage,
  resolveReadingPeriod,
  toCreateReadingLogRequest,
  toUpdateReadingLogRequest,
} from "../lib";
import {
  MEMO_MAX_LENGTH,
  type SaveReadingLogFormInput,
  type SaveReadingLogFormValues,
} from "../model";

interface SaveReadingLogFormProps {
  myBook: { id: number; currentPage: number; totalPage: number | null };
  /** 있으면 수정, 없으면 작성. */
  log?: ReadingLogSummary;
  onSaved: () => void;
  onCancel: () => void;
}

type FormControl = Control<
  SaveReadingLogFormInput,
  unknown,
  SaveReadingLogFormValues
>;

/** 독서 기록 작성·수정 폼. `Dialog` 안에 넣어 쓴다. */
export function SaveReadingLogForm({
  myBook,
  log,
  onSaved,
  onCancel,
}: SaveReadingLogFormProps) {
  const {
    control,
    handleSubmit,
    setError,
    setFocus,
    formState: { errors },
  } = useSaveReadingLogForm({ ...myBook, log });
  const { mutateAsync: createReadingLog, isPending: isCreating } =
    useCreateReadingLog();
  const { mutateAsync: updateReadingLog, isPending: isUpdating } =
    useUpdateReadingLog();

  /**
   * 버튼을 막는 것만으로는 부족하다. 다시 그려지기 전에 연달아 누르면 두 번째 제출도
   * 통과해 같은 기록이 두 개 생긴다.
   *
   * 화면 표시에는 폼의 `isSubmitting`을 쓰지 않는다. 여기서 걸러진 두 번째 제출이 바로
   * 끝나면서 그 값을 false로 되돌려, 저장 중인데도 버튼이 다시 켜진다.
   */
  const isSavingRef = useRef(false);
  const isSaving = isCreating || isUpdating;

  // 저장 중에 창이 닫히면 실패해도 안내를 볼 수 없다.
  useDialogCloseLock(isSaving);

  const save = async (values: SaveReadingLogFormValues) => {
    if (isSavingRef.current) return;
    isSavingRef.current = true;

    try {
      if (log) {
        await updateReadingLog({
          id: log.id,
          myBookId: myBook.id,
          payload: toUpdateReadingLogRequest(values),
        });
      } else {
        await createReadingLog(toCreateReadingLogRequest(myBook.id, values));
      }
    } catch (error) {
      if (isAPIError(error) && error.isCanceled) return;

      setError("root", {
        message: isAPIError(error)
          ? error.userMessage
          : "기록을 저장하지 못했어요.",
      });
      return;
    } finally {
      isSavingRef.current = false;
    }

    onSaved();
  };

  /*
   * 날짜는 비웠을 때 `undefined`가 아니라 `null`을 폼에 넣는다. react-hook-form은
   * `undefined`를 "값 없음"으로 보고 기본값을 되살려, 지우거나 고쳐 쓸 수 없게 된다.
   */
  return (
    <DialogForm onSubmit={(event) => handleSubmit(save)(event)} noValidate>
      <DialogBody>
        <FieldGroup>
          <Controller
            name="date"
            control={control}
            render={({ field }) => (
              <InputDatepicker
                ref={field.ref}
                id="reading-log-date"
                label="날짜"
                value={field.value ?? undefined}
                onChange={(value) => field.onChange(value ?? null)}
                toDate={new Date()}
                onComplete={() => setFocus("startTime")}
                error={errors.date?.message}
              />
            )}
          />

          <PairedFields
            id="reading-log-time"
            legend="읽은 시간"
            description="자정을 넘기면 다음 날로 계산해요"
          >
            <div className="grid grid-cols-2 gap-4">
              <Controller
                name="startTime"
                control={control}
                render={({ field }) => (
                  <InputTimepicker
                    ref={field.ref}
                    id="reading-log-start-time"
                    label="시작 시각"
                    value={field.value}
                    onChange={field.onChange}
                    onComplete={() => setFocus("endTime")}
                    error={errors.startTime?.message}
                  />
                )}
              />
              <Controller
                name="endTime"
                control={control}
                render={({ field }) => (
                  <InputTimepicker
                    ref={field.ref}
                    id="reading-log-end-time"
                    label="종료 시각"
                    value={field.value}
                    onChange={field.onChange}
                    // 이어 읽던 쪽이 미리 들어 있어, 선택해 두면 그대로 넘기거나 바로 덮어쓸 수 있다.
                    onComplete={() =>
                      setFocus("startPage", { shouldSelect: true })
                    }
                    error={errors.endTime?.message}
                  />
                )}
              />
            </div>
            <ReadingPeriodPreview control={control} />
          </PairedFields>

          <PairedFields
            id="reading-log-pages"
            legend="읽은 쪽"
            // 수정할 때 시작 쪽은 그 기록에 적었던 값이라 설명할 것이 없다.
            description={log ? null : describeStartPage(myBook)}
          >
            <div className="grid grid-cols-2 gap-4">
              <Controller
                name="startPage"
                control={control}
                render={({ field }) => (
                  <FormInput
                    id="reading-log-start-page"
                    label="시작 쪽"
                    inputMode="numeric"
                    rightSlot={
                      <span className="text-sm" aria-hidden="true">
                        쪽
                      </span>
                    }
                    inputClassName="text-right tabular-nums"
                    error={errors.startPage?.message}
                    {...field}
                  />
                )}
              />
              <Controller
                name="endPage"
                control={control}
                render={({ field }) => (
                  <FormInput
                    id="reading-log-end-page"
                    label="종료 쪽"
                    inputMode="numeric"
                    rightSlot={
                      <span className="text-sm" aria-hidden="true">
                        쪽
                      </span>
                    }
                    inputClassName="text-right tabular-nums"
                    error={errors.endPage?.message}
                    {...field}
                  />
                )}
              />
            </div>
            <ReadingPagesPreview control={control} totalPage={myBook.totalPage} />
          </PairedFields>

          <Controller
            name="memo"
            control={control}
            render={({ field }) => (
              <FormTextarea
                id="reading-log-memo"
                label="메모"
                optional
                limit={MEMO_MAX_LENGTH}
                error={errors.memo?.message}
                {...field}
              />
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
    </DialogForm>
  );
}

/**
 * 나란히 놓인 두 칸을 묶는다. 설명은 두 칸 위에 한 번만 둔다. 한쪽 라벨 밑에 두면 그 칸만
 * 내려가 두 입력칸의 높이가 어긋난다.
 */
function PairedFields({
  id,
  legend,
  description,
  children,
}: {
  id: string;
  legend: string;
  description: string | null;
  children: ReactNode;
}) {
  const descriptionId = description ? `${id}-description` : undefined;

  /*
   * 간격은 gap이 아니라 margin으로 준다. fieldset의 legend는 flex 항목으로 놓이지 않아 gap이
   * 걸리지 않는다. fieldset의 기본 min-inline-size(min-content)는 좁은 창에서 줄어들지 않게 막아 푼다.
   */
  return (
    <FieldSet className="min-w-0 gap-0" aria-describedby={descriptionId}>
      <FieldLegend className="mb-1">{legend}</FieldLegend>
      {description ? (
        <p
          id={descriptionId}
          className="text-sm leading-normal text-muted-foreground"
        >
          {description}
        </p>
      ) : null}
      <div className="mt-3 flex flex-col gap-2">{children}</div>
    </FieldSet>
  );
}

/**
 * 고른 시각으로 계산한 독서 시간. 종료가 시작보다 이르면 다음 날로 보기 때문에, 잘못
 * 입력했을 때 "다음 날까지 23시간 읽음"처럼 바로 드러나야 사용자가 알아챈다.
 */
function ReadingPeriodPreview({ control }: { control: FormControl }) {
  const [date, startTime, endTime] = useWatch({
    control,
    name: ["date", "startTime", "endTime"],
  });

  const period =
    date && startTime && endTime
      ? resolveReadingPeriod({ date, startTime, endTime })
      : null;

  return (
    <p
      aria-live="polite"
      className="text-sm leading-normal text-muted-foreground empty:hidden"
    >
      {period
        ? `${period.endsNextDay ? "다음 날까지 " : ""}${formatMinutes(period.minutes)} 읽음`
        : null}
    </p>
  );
}

/** 쪽 칸 아래의 미리보기. 시각 칸 아래의 독서 시간처럼, 잘못 친 쪽을 저장하기 전에 알아채게 한다. */
function ReadingPagesPreview({
  control,
  totalPage,
}: {
  control: FormControl;
  totalPage: number | null;
}) {
  const [startPage, endPage] = useWatch({
    control,
    name: ["startPage", "endPage"],
  });

  return (
    <p
      aria-live="polite"
      className="text-sm leading-normal text-muted-foreground tabular-nums empty:hidden"
    >
      {describeReadingPages({
        startPage: startPage ?? "",
        endPage: endPage ?? "",
        totalPage,
      })}
    </p>
  );
}
