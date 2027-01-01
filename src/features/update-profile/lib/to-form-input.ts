import { Gender, type User } from "@/entities/user";

import type { UpdateProfileInput } from "../model";

export const toFormInput = ({
  name,
  birthday,
  gender,
}: User): UpdateProfileInput => ({
  name: name ?? "",
  birthday,
  gender: gender === Gender.UNKNOWN ? null : gender,
});
