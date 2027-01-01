import { CUSTOM_BOOK_NOTE_TEMPLATE_LIMIT_MESSAGE } from "@/entities/book-note";
import { isAPIError } from "@/shared/api";

export const getSaveBookNoteTemplateErrorMessage = (error: unknown): string => {
  if (!isAPIError(error)) return "기록법을 저장하지 못했어요.";

  switch (error.statusCode) {
    case 400:
      return "다른 곳에서 먼저 고쳤을 수 있어요. 새로고침한 뒤 다시 고쳐주세요.";
    case 404:
      return "이미 지운 기록법이에요.";
    case 409:
      return CUSTOM_BOOK_NOTE_TEMPLATE_LIMIT_MESSAGE;
    default:
      return error.userMessage;
  }
};
