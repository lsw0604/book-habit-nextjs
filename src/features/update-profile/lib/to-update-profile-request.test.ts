import { describe, expect, it } from "vitest";

import { Gender } from "@/entities/user";

import type { UpdateProfileInput } from "../model/update-profile.schema";

import { toUpdateProfileRequest } from "./to-update-profile-request";

const INITIAL: UpdateProfileInput = {
  name: "홍길동",
  birthday: new Date(1995, 4, 1),
  gender: Gender.MALE,
};

describe("toUpdateProfileRequest", () => {
  it("이름만 바꾸면 이름만 담는다", () => {
    expect(
      toUpdateProfileRequest({ ...INITIAL, name: "김철수" }, INITIAL),
    ).toEqual({ name: "김철수" });
  });

  it("앞뒤 공백을 지운 이름이 처음 값과 같으면 담지 않는다", () => {
    expect(
      toUpdateProfileRequest({ ...INITIAL, name: "  홍길동 " }, INITIAL),
    ).toEqual({});
  });

  it('1995-05-01 0시(서울)는 "1995-05-01"로 보낸다', () => {
    const initial = { ...INITIAL, birthday: null };

    expect(
      toUpdateProfileRequest(
        { ...initial, birthday: new Date(1995, 4, 1) },
        initial,
      ),
    ).toEqual({ birthday: "1995-05-01" });
  });

  it("같은 날의 다른 시각이면 생년월일이 바뀌지 않은 것으로 본다", () => {
    expect(
      toUpdateProfileRequest(
        { ...INITIAL, birthday: new Date(1995, 4, 1, 23, 59) },
        INITIAL,
      ),
    ).toEqual({});
  });

  it("바뀐 것이 없으면 빈 객체다", () => {
    expect(toUpdateProfileRequest({ ...INITIAL }, INITIAL)).toEqual({});
    expect(
      toUpdateProfileRequest(
        { name: "홍길동", birthday: null, gender: null },
        { name: "홍길동", birthday: null, gender: null },
      ),
    ).toEqual({});
  });
});
