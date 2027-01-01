import { CUSTOM_BOOK_NOTE_TEMPLATE_LIMIT_MESSAGE } from "@/entities/book-note";
import { isAPIError } from "@/shared/api";

export const getSaveBookNoteTemplateErrorMessage = (error: unknown): string => {
  if (!isAPIError(error)) return "기록법을 저장하지 못했어요.";

  switch (error.statusCode) {
    case 409:
      return CUSTOM_BOOK_NOTE_TEMPLATE_LIMIT_MESSAGE;
    default:
      return error.userMessage;
  }
};
