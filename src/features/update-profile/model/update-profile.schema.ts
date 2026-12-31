import { z } from "zod";

import {
  type Gender,
  userBirthdaySchema,
  userGenderSchema,
  userNameSchema,
} from "@/entities/user";

export interface UpdateProfileInput {
  name: string;
  birthday: Date | null;
  gender: Gender.MALE | Gender.FEMALE | null;
}

/**
 * 처음 값이 있던 칸을 비우지 못하게 하려고 처음 값을 받는다. 서버가 `null`을 받지 않아 비운 채로
 * 보낼 방법이 없고, 막지 않으면 저장했다고 하면서 값은 그대로 남는다.
 */
export const createUpdateProfileSchema = (
  initial: UpdateProfileInput,
): z.ZodType<UpdateProfileInput, UpdateProfileInput> =>
  z.object({
    name: userNameSchema,
    birthday: userBirthdaySchema
      .nullable()
      .refine((birthday) => birthday !== null || initial.birthday === null, {
        message: "생년월일은 지울 수 없어요. 다른 날짜를 골라주세요.",
      }),
    gender: userGenderSchema
      .nullable()
      .refine((gender) => gender !== null || initial.gender === null, {
        message: "성별은 지울 수 없어요.",
      }),
  });
