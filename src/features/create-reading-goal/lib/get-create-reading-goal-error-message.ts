import { isAPIError } from "@/shared/api";

/** 409는 같은 연도·월·지표의 목표가 이미 있다는 뜻이라, 다시 시도하라는 안내가 맞지 않는다. */
export const getCreateReadingGoalErrorMessage = (error: unknown): string => {
  if (!isAPIError(error)) return "목표를 만들지 못했어요.";

  return error.statusCode === 409 ? "이미 등록한 목표예요." : error.userMessage;
};
