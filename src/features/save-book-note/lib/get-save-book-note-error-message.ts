import type { BookNoteTemplateKey } from "@/entities/book-note";
import { isAPIError } from "@/shared/api";

/** 내 기록법은 다른 기기에서 지우거나 고칠 수 있어, 다시 시도하라는 안내로는 풀리지 않는다. */
export const getSaveBookNoteErrorMessage = (
  error: unknown,
  template: BookNoteTemplateKey,
): string => {
  if (!isAPIError(error)) return "노트를 저장하지 못했어요.";

  if (template === "CUSTOM") {
    if (error.statusCode === 404) {
      return "이 기록법을 찾을 수 없어요. 다른 기록법을 골라주세요.";
    }
    if (error.statusCode === 400) {
      return "기록법이 다른 곳에서 바뀌었을 수 있어요. 쓴 글을 복사해 둔 뒤 다시 열어주세요.";
    }
  }

  return error.userMessage;
};
