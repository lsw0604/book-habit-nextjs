import { describe, expect, it } from "vitest";

import { Gender } from "@/entities/user";

import {
  createUpdateProfileSchema,
  type UpdateProfileInput,
} from "./update-profile.schema";

const FILLED: UpdateProfileInput = {
  name: "홍길동",
  birthday: new Date(1995, 4, 1),
  gender: Gender.MALE,
};

const EMPTY: UpdateProfileInput = {
  name: "홍길동",
  birthday: null,
  gender: null,
};

const messages = (
  initial: UpdateProfileInput,
  input: Partial<UpdateProfileInput>,
) =>
  createUpdateProfileSchema(initial)
    .safeParse({ ...initial, ...input })
    .error?.issues.map(({ message }: { message: string }) => message) ?? [];

describe("생년월일", () => {
  it("처음 값이 있었는데 비우면 지울 수 없다고 막는다", () => {
    expect(messages(FILLED, { birthday: null })).toContain(
      "생년월일은 지울 수 없어요. 다른 날짜를 골라주세요.",
    );
  });

  it("처음부터 비어 있었으면 비운 채로 통과한다", () => {
    expect(createUpdateProfileSchema(EMPTY).safeParse(EMPTY).success).toBe(
      true,
    );
  });
});

describe("성별", () => {
  it("처음 값이 있었는데 비우면 지울 수 없다고 막는다", () => {
    expect(messages(FILLED, { gender: null })).toContain(
      "성별은 지울 수 없어요.",
    );
  });

  it("처음부터 비어 있었으면 비운 채로 통과한다", () => {
    expect(
      createUpdateProfileSchema({ ...FILLED, gender: null }).safeParse({
        ...FILLED,
        gender: null,
      }).success,
    ).toBe(true);
  });
});
