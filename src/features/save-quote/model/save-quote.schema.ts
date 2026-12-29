import { z } from "zod";

/** 서버에는 제한이 없다. 문장이 아니라 장 전체를 붙여 넣는 일을 막으려고 화면에서 정했다. */
export const QUOTE_MAX_LENGTH = 1000;

interface SaveQuoteSchemaOptions {
  /** 쪽의 상한. 모르는 책은 `null`이고, 그때는 상한을 두지 않는다. */
  totalPage: number | null;
}

/** 상한이 책마다 달라서 스키마를 상수가 아니라 함수로 만든다. */
export const createSaveQuoteSchema = ({ totalPage }: SaveQuoteSchemaOptions) =>
  z.object({
    content: z
      .string()
      .trim()
      .min(1, { message: "문장을 입력해주세요." })
      .max(QUOTE_MAX_LENGTH, {
        message: `${QUOTE_MAX_LENGTH.toLocaleString("ko-KR")}자까지 쓸 수 있어요.`,
      }),
    page: z
      .string()
      .trim()
      .min(1, { message: "쪽을 입력해주세요." })
      .regex(/^\d+$/, { message: "숫자만 입력해주세요." })
      .transform(Number)
      .refine((page) => totalPage === null || page <= totalPage, {
        message: `총 ${totalPage}쪽을 넘을 수 없어요.`,
      }),
  });

type SaveQuoteSchema = ReturnType<typeof createSaveQuoteSchema>;

export type SaveQuoteFormInput = z.input<SaveQuoteSchema>;
export type SaveQuoteFormValues = z.output<SaveQuoteSchema>;
