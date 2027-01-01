import { z } from "zod";

import {
  userBirthdaySchema,
  userGenderSchema,
  userNameSchema,
} from "@/entities/user";

export const registerSchema = z
  .object({
    email: z.string().email("이메일 형식이 올바르지 않습니다."),
    password: z
      .string()
      .min(8, "비밀번호는 최소 8자 이상이어야 합니다.")
      .superRefine((value, ctx) => {
        if (!/[0-9]/.test(value)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "비밀번호에는 최소 하나의 숫자가 포함되어야 합니다.",
          });
        }

        if (!/[a-zA-Z]/.test(value)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "비밀번호에는 최소 하나의 영어 문자가 포함되어야 합니다.",
          });
        }

        if (!/[!@#$%^&*(),.?:{}|<>]/.test(value)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "비밀번호에는 최소 하나의 특수 문자가 포함되어야 합니다.",
          });
        }
      }),
    checkPassword: z.string().min(8, "비밀번호는 최소 8자 이상이어야 합니다."),
    name: userNameSchema,
    // 미리 골라 두면 건드리지 않은 사람도 그 성별로 저장되고, 서버는 저장한 성별을 지우지 못한다.
    gender: userGenderSchema
      .nullable()
      .refine((value): boolean => value !== null, {
        message: "성별을 골라주세요.",
      }),
    // 처음에는 비어 있는 칸이라 `undefined`를 받되, 비운 채로는 가입할 수 없다.
    birthday: userBirthdaySchema
      .optional()
      .refine((value) => value !== undefined, {
        message: "생년월일을 입력해주세요.",
      }),
  })
  .refine((data) => data.password === data.checkPassword, {
    message: "비밀번호가 일치하지 않습니다.",
    path: ["checkPassword"],
  });

export type RegisterType = z.infer<typeof registerSchema>;

export const DEFAULT_REGISTER: RegisterType = {
  email: "",
  password: "",
  checkPassword: "",
  name: "",
  gender: null,
  birthday: undefined,
};
