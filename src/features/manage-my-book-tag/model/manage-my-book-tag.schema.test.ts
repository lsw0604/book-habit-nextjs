import { describe, expect, it } from "vitest";

import { manageMyBookTagSchema } from "./manage-my-book-tag.schema";

const parse = (tagValue: string) =>
  manageMyBookTagSchema.safeParse({ tagValue });

const firstError = (tagValue: string) =>
  parse(tagValue).error?.issues[0]?.message;

describe("태그 값", () => {
  it("앞뒤 공백을 지운다", () => {
    expect(parse(" 심리학 ").data).toEqual({ tagValue: "심리학" });
  });

  it.each(["", "   "])("비었거나 공백만 있으면(%j) 거부한다", (tagValue) => {
    expect(firstError(tagValue)).toBe("태그를 입력해주세요.");
  });

  it("30자까지 되고 31자는 거부한다", () => {
    expect(parse("가".repeat(30)).success).toBe(true);
    expect(firstError("가".repeat(31))).toBe("태그는 30자까지 쓸 수 있어요.");
  });

  it("글자 수는 공백을 지운 뒤에 센다", () => {
    expect(parse(` ${"가".repeat(30)} `).success).toBe(true);
  });
});
