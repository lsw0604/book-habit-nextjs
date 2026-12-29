import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { Gender } from "./user.model";
import {
  userBirthdaySchema,
  userGenderSchema,
  userNameSchema,
} from "./user.schema";

/** 폼은 칸마다 첫 오류만 보여준다. */
const firstError = (result: { error?: { issues: { message: string }[] } }) =>
  result.error?.issues[0]?.message;

describe("userNameSchema", () => {
  it("빈 값은 이름을 입력하라고 막는다", () => {
    expect(firstError(userNameSchema.safeParse(""))).toBe(
      "이름을 입력해주세요.",
    );
  });

  it.each(["가", "  가  "])(
    "앞뒤 공백을 빼고 1자인 %j는 2자 이상이라고 막는다",
    (name) => {
      expect(firstError(userNameSchema.safeParse(name))).toBe(
        "이름은 2자 이상 입력해주세요.",
      );
    },
  );

  it('2자인 "가나"는 통과한다', () => {
    expect(userNameSchema.safeParse("가나").success).toBe(true);
  });

  it("앞뒤 공백을 지운 값을 돌려준다", () => {
    expect(userNameSchema.safeParse("  홍길동 ").data).toBe("홍길동");
  });
});

describe("userBirthdaySchema", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  /** 날짜 입력칸은 그날 0시(서울)를 넘긴다. 지금 시각이 하루 중 언제든 결과가 같아야 한다. */
  describe.each([
    ["0시 30분", new Date(2026, 0, 10, 0, 30)],
    ["23시 30분", new Date(2026, 0, 10, 23, 30)],
  ])("지금이 2026-01-10 %s일 때", (_label, now) => {
    beforeEach(() => {
      vi.setSystemTime(now);
    });

    it("어제는 통과한다", () => {
      expect(userBirthdaySchema.safeParse(new Date(2026, 0, 9)).success).toBe(
        true,
      );
    });

    it.each([
      ["오늘", new Date(2026, 0, 10)],
      ["내일", new Date(2026, 0, 11)],
    ])("%s은 막는다", (_name, birthday) => {
      expect(firstError(userBirthdaySchema.safeParse(birthday))).toBe(
        "생년월일은 오늘보다 이전 날짜로 골라주세요.",
      );
    });
  });
});

describe("userGenderSchema", () => {
  it.each([Gender.MALE, Gender.FEMALE])("%s는 통과한다", (gender) => {
    expect(userGenderSchema.safeParse(gender).success).toBe(true);
  });

  it("UNKNOWN은 막는다", () => {
    expect(userGenderSchema.safeParse(Gender.UNKNOWN).success).toBe(false);
  });
});
