import { toDateKey } from "@/shared/lib";

import type { RequestUpdateProfileDTO } from "../api";
import type { UpdateProfileInput } from "../model";

const toBirthdayKey = (birthday: Date | null) =>
  birthday && toDateKey(birthday);

/** 처음 값과 달라진 칸만 담는다. 바뀐 것이 없으면 `{}`다. */
export const toUpdateProfileRequest = (
  input: UpdateProfileInput,
  initial: UpdateProfileInput,
): RequestUpdateProfileDTO => {
  const name = input.name.trim();
  // 서버가 준 생년월일에는 시각이 붙어 있어 날짜끼리 비교한다.
  const birthday = toBirthdayKey(input.birthday);
  const { gender } = input;

  return {
    ...(name !== initial.name && { name }),
    ...(birthday &&
      birthday !== toBirthdayKey(initial.birthday) && { birthday }),
    ...(gender && gender !== initial.gender && { gender }),
  };
};
