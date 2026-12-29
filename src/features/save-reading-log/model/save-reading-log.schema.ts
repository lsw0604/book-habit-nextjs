import { z } from "zod";

import { toDateKey } from "@/shared/lib";

export const MEMO_MAX_LENGTH = 500;

/** 인풋은 문자열을 들고 있다가 제출할 때 숫자가 된다. */
const pageField = (label: string) =>
  z
    .string()
    .trim()
    .min(1, { message: `${label} 쪽을 입력해주세요.` })
    .regex(/^\d+$/, { message: "숫자만 입력해주세요." })
    .transform(Number);

interface SaveReadingLogSchemaOptions {
  /** 종료 쪽의 상한. 모르는 책은 `null`이고, 그때는 상한을 두지 않는다. */
  totalPage: number | null;
  /** 테스트에서 오늘을 고정할 때만 넘긴다. */
  today?: Date;
}

/** 상한이 책마다 달라서 스키마를 상수가 아니라 함수로 만든다. */
export const createSaveReadingLogSchema = ({
  totalPage,
  today,
}: SaveReadingLogSchemaOptions) =>
  z
    .object({
      date: z
        .date({ message: "날짜를 입력해주세요." })
        // 시각까지 비교하면 오늘 날짜가 미래로 판정될 수 있어 날짜만 본다.
        .refine((date) => toDateKey(date) <= toDateKey(today ?? new Date()), {
          message: "미래 날짜는 기록할 수 없어요.",
        }),
      startTime: z.date({ message: "시작 시각을 입력해주세요." }),
      endTime: z.date({ message: "종료 시각을 입력해주세요." }),
      startPage: pageField("시작"),
      endPage: pageField("종료"),
      memo: z
        .string()
        .trim()
        .max(MEMO_MAX_LENGTH, {
          message: `메모는 ${MEMO_MAX_LENGTH}자까지 쓸 수 있어요.`,
        }),
    })
    .superRefine(({ startPage, endPage }, context) => {
      if (endPage < startPage) {
        context.addIssue({
          code: "custom",
          path: ["endPage"],
          message: "종료 쪽은 시작 쪽보다 작을 수 없어요.",
        });
      } else if (totalPage !== null && endPage > totalPage) {
        context.addIssue({
          code: "custom",
          path: ["endPage"],
          message: `총 ${totalPage}쪽을 넘을 수 없어요.`,
        });
      }
    });

type SaveReadingLogSchema = ReturnType<typeof createSaveReadingLogSchema>;

export type SaveReadingLogFormInput = z.input<SaveReadingLogSchema>;
export type SaveReadingLogFormValues = z.output<SaveReadingLogSchema>;
