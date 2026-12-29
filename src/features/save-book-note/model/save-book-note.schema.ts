import { z } from "zod";

import type {
  BookNoteTemplate,
  BookNoteTemplateKey,
} from "@/entities/book-note";

/**
 * 칸 구성과 상한이 서버에서 오므로 스키마도 템플릿을 받아 만든다.
 *
 * `contents`에는 모든 기록법의 칸이 함께 들어 있다. 기록법을 바꿨다가 되돌려도 쓴 글이
 * 남게 하기 위해서다. 검사는 고른 기록법의 칸만 한다.
 */
export const createSaveBookNoteSchema = (
  templates: readonly BookNoteTemplate[],
) =>
  z
    .object({
      template: z.custom<BookNoteTemplateKey>(
        (value) => templates.some(({ template }) => template === value),
        { message: "기록법을 골라주세요." },
      ),
      contents: z.record(z.string(), z.string().trim()),
    })
    .superRefine(({ template, contents }, context) => {
      const sections =
        templates.find((candidate) => candidate.template === template)
          ?.sections ?? [];

      if (sections.every(({ key }) => !contents[key])) {
        context.addIssue({
          code: "custom",
          path: ["contents", sections[0]?.key ?? ""],
          message: "한 칸 이상 적어주세요.",
        });
        return;
      }

      for (const { key, maxLength } of sections) {
        const { length } = contents[key] ?? "";
        if (length <= maxLength) continue;

        context.addIssue({
          code: "custom",
          path: ["contents", key],
          message: `${maxLength.toLocaleString("ko-KR")}자까지 쓸 수 있어요. 지금 ${length.toLocaleString("ko-KR")}자예요.`,
        });
      }
    });

type SaveBookNoteSchema = ReturnType<typeof createSaveBookNoteSchema>;

export type SaveBookNoteFormInput = z.input<SaveBookNoteSchema>;
export type SaveBookNoteFormValues = z.output<SaveBookNoteSchema>;
