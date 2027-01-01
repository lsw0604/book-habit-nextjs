import { describe, expect, it } from "vitest";

import { Gender } from "@/entities/user";

import { registerSchema, type RegisterType } from "./register.schema";

const VALID: RegisterType = {
  email: "reader@example.com",
  password: "reading1!",
  checkPassword: "reading1!",
  name: "홍길동",
  gender: Gender.MALE,
  birthday: new Date(1995, 4, 1),
};

const messages = (input: Partial<RegisterType>) =>
  registerSchema
    .safeParse({ ...VALID, ...input })
    .error?.issues.map(({ message }) => message) ?? [];

describe("registerSchema", () => {
  it("모두 채우면 통과하고 이름의 앞뒤 공백을 지운다", () => {
    expect(
      registerSchema.safeParse({ ...VALID, name: " 홍길동 " }).data,
    ).toEqual(VALID);
  });

  it("성별을 고르지 않으면 골라 달라고 막는다", () => {
    expect(messages({ gender: null })).toEqual(["성별을 골라주세요."]);
  });

  it("생년월일을 비우면 입력하라고 막는다", () => {
    expect(messages({ birthday: undefined })).toEqual([
      "생년월일을 입력해주세요.",
    ]);
  });

  it("생년월일이 오늘이면 막는다", () => {
    expect(messages({ birthday: new Date() })).toEqual([
      "생년월일은 오늘보다 이전 날짜로 골라주세요.",
    ]);
  });
});
