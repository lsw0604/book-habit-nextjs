import { z } from "zod";

const NAME_MAX_LENGTH = 30;
export const BOOK_NOTE_TEMPLATE_PROMPT_MAX_LENGTH = 100;
export const BOOK_NOTE_TEMPLATE_MAX_SECTIONS = 10;

/** 서버가 글자를 코드 포인트로 세므로 맞춘다. `length`로 세면 이모지 하나가 두 글자다. */
export const countTemplateText = (text: string) => [...text].length;

const limitedText = (maxLength: number) =>
  z
    .string()
    .trim()
    .superRefine((value, context) => {
      const length = countTemplateText(value);
      if (length <= maxLength) return;

      context.addIssue({
        code: "custom",
        message: `${maxLength}자까지 쓸 수 있어요. 지금 ${length}자예요.`,
      });
    });

export const saveBookNoteTemplateSchema = z.object({
  name: limitedText(NAME_MAX_LENGTH).min(1, "이름을 적어주세요."),
  sections: z
    .array(
      z.object({
        /** 이미 있는 칸의 `key`. 새 칸이면 `null`이고 서버가 만든다. */
        sectionKey: z.string().nullable(),
        label: limitedText(NAME_MAX_LENGTH).min(1, "칸 이름을 적어주세요."),
        prompt: limitedText(BOOK_NOTE_TEMPLATE_PROMPT_MAX_LENGTH),
      }),
    )
    .min(1, "칸이 하나는 있어야 해요.")
    .max(
      BOOK_NOTE_TEMPLATE_MAX_SECTIONS,
      `칸은 ${BOOK_NOTE_TEMPLATE_MAX_SECTIONS}개까지 만들 수 있어요.`,
    ),
});

export type SaveBookNoteTemplateFormInput = z.input<
  typeof saveBookNoteTemplateSchema
>;
export type SaveBookNoteTemplateFormValues = z.output<
  typeof saveBookNoteTemplateSchema
>;
