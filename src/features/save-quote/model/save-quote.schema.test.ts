import { describe, expect, it } from "vitest";

import { createSaveQuoteSchema } from "./save-quote.schema";

const parse = (
  input: Partial<{ content: string; page: string }>,
  totalPage: number | null = 300,
) =>
  createSaveQuoteSchema({ totalPage }).safeParse({
    content: "문장",
    page: "10",
    ...input,
  });

const messages = (result: ReturnType<typeof parse>) =>
  result.error?.issues.map(({ message }) => message);

describe("createSaveQuoteSchema", () => {
  it("앞뒤 공백만 지우고 가운데 줄바꿈은 남긴다. 쪽은 숫자가 된다", () => {
    expect(parse({ content: "  문장\n둘째 줄 \n", page: " 42 " }).data).toEqual(
      {
        content: "문장\n둘째 줄",
        page: 42,
      },
    );
  });

  it("공백뿐인 문장을 막는다", () => {
    expect(messages(parse({ content: " \n " }))).toEqual([
      "문장을 입력해주세요.",
    ]);
  });

  it("1,000자는 통과하고 1,001자는 막는다", () => {
    expect(parse({ content: "가".repeat(1000) }).success).toBe(true);
    expect(messages(parse({ content: "가".repeat(1001) }))).toEqual([
      "1,000자까지 쓸 수 있어요.",
    ]);
  });

  it.each(["1.5", "-1", "열"])("쪽에 %s은 쓸 수 없다", (page) => {
    expect(messages(parse({ page }))).toEqual(["숫자만 입력해주세요."]);
  });

  it("빈 쪽을 막는다", () => {
    expect(messages(parse({ page: " " }))).toContain("쪽을 입력해주세요.");
  });

  it("총 쪽수까지만 받고, 총 쪽수를 모르면 상한이 없다", () => {
    expect(parse({ page: "300" }).success).toBe(true);
    expect(messages(parse({ page: "301" }))).toEqual([
      "총 300쪽을 넘을 수 없어요.",
    ]);
    expect(parse({ page: "9999" }, null).success).toBe(true);
  });
});
