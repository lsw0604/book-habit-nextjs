import { z } from "zod";

import { toDateKey } from "@/shared/lib";

import { Gender } from "./user.model";

/**
 * 이름·생년월일·성별 입력칸.
 *
 * 회원가입과 프로필 수정이 같은 칸을 쓰는데 두 feature는 서로 참조할 수 없어 여기에 둔다.
 * 비워도 되는지는 폼마다 달라 각 feature의 스키마가 정한다.
 */
export const userNameSchema = z
  .string()
  .trim()
  .min(1, { message: "이름을 입력해주세요." })
  .min(2, { message: "이름은 2자 이상 입력해주세요." });

export const userBirthdaySchema = z
  .date()
  // 시각까지 비교하면 하루 중 언제 저장하느냐에 따라 결과가 달라져 날짜만 본다.
  .refine((date) => toDateKey(date) < toDateKey(new Date()), {
    message: "생년월일은 오늘보다 이전 날짜로 골라주세요.",
  });

export const userGenderSchema = z.enum([Gender.MALE, Gender.FEMALE], {
  message: "성별은 남자 또는 여자여야 합니다.",
});
