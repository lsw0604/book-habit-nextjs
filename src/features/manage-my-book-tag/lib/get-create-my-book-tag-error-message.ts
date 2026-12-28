import { isAPIError } from "@/shared/api";

const HTTP_CONFLICT = 409;

export const getCreateMyBookTagErrorMessage = (error: unknown): string => {
  if (!isAPIError(error)) return "태그를 추가하지 못했어요.";
  if (error.statusCode === HTTP_CONFLICT) return "이미 붙인 태그예요.";

  return error.userMessage;
};
