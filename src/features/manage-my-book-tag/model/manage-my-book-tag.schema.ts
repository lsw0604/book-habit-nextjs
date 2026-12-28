import { z } from "zod";

const TAG_VALUE_MAX_LENGTH = 30;

export const manageMyBookTagSchema = z.object({
  tagValue: z
    .string()
    .trim()
    .min(1, { message: "태그를 입력해주세요." })
    .max(TAG_VALUE_MAX_LENGTH, {
      message: `태그는 ${TAG_VALUE_MAX_LENGTH}자까지 쓸 수 있어요.`,
    }),
});

export type ManageMyBookTagFormValues = z.output<typeof manageMyBookTagSchema>;
