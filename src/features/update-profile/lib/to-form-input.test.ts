import { describe, expect, it } from "vitest";

import { Gender, Provider, type User } from "@/entities/user";

import { toFormInput } from "./to-form-input";

const USER: User = {
  id: 7,
  email: "reader@example.com",
  name: "홍길동",
  birthday: new Date(1995, 4, 1),
  profile: "",
  gender: Gender.FEMALE,
  provider: Provider.LOCAL,
};

describe("toFormInput", () => {
  it("이름이 null이면 빈 문자열이다", () => {
    expect(toFormInput({ ...USER, name: null }).name).toBe("");
  });

  it("성별이 UNKNOWN이면 null이다", () => {
    expect(toFormInput({ ...USER, gender: Gender.UNKNOWN }).gender).toBeNull();
  });

  it("생년월일과 이름은 그대로다", () => {
    expect(toFormInput(USER)).toEqual({
      name: "홍길동",
      birthday: USER.birthday,
      gender: Gender.FEMALE,
    });
    expect(toFormInput({ ...USER, birthday: null }).birthday).toBeNull();
  });
});
