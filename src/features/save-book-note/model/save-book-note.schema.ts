import { z } from "zod";

import type { BookNoteTemplateId } from "@/entities/book-note";

import type { BookNoteTemplateOption } from "./book-note-template-option.model";

/**
 * 칸 구성과 상한이 서버에서 오므로 스키마도 기록법 목록을 받아 만든다.
 *
 * `contents`에는 모든 기록법의 칸이 함께 들어 있다. 기록법을 바꿨다가 되돌려도 쓴 글이
 * 남게 하기 위해서다. 검사는 고른 기록법의 칸만 한다.
 */
export const createSaveBookNoteSchema = (
  options: readonly BookNoteTemplateOption[],
) =>
  z
    .object({
      templateId: z.custom<BookNoteTemplateId>(
        (value) => options.some(({ id }) => id === value),
        { message: "기록법을 골라주세요." },
      ),
      // 폼을 연 뒤에 기록법에 더한 칸은 아직 값이 없을 수 있다.
      contents: z.record(z.string(), z.string().trim().optional()),
    })
    .superRefine(({ templateId, contents }, context) => {
      const sections =
        options.find(({ id }) => id === templateId)?.sections ?? [];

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
