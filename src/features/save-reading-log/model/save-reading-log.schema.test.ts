import { describe, expect, it } from "vitest";

import { createSaveReadingLogSchema } from "./save-reading-log.schema";

const TODAY = new Date(2026, 0, 10, 9, 0);

const VALID = {
  date: new Date(2026, 0, 3),
  startTime: new Date(2026, 0, 10, 14, 0),
  endTime: new Date(2026, 0, 10, 14, 35),
  startPage: "10",
  endPage: "30",
  memo: "",
};

const parse = (
  input: Record<string, unknown>,
  totalPage: number | null = 200,
) =>
  createSaveReadingLogSchema({ totalPage, today: TODAY }).safeParse({
    ...VALID,
    ...input,
  });

/** 폼은 칸마다 첫 오류만 보여준다. */
const firstError = (
  field: string,
  input: Record<string, unknown>,
  totalPage?: number | null,
) =>
  parse(input, totalPage).error?.issues.find(({ path }) => path[0] === field)
    ?.message;

describe("쪽", () => {
  it("0쪽부터 0쪽까지도 기록할 수 있고 숫자로 바뀐다", () => {
    expect(parse({ startPage: "0", endPage: "0" }).data).toMatchObject({
      startPage: 0,
      endPage: 0,
    });
  });

  it("비어 있으면 입력하라고 안내한다", () => {
    expect(firstError("startPage", { startPage: "" })).toBe(
      "시작 쪽을 입력해주세요.",
    );
    expect(firstError("endPage", { endPage: "" })).toBe(
      "종료 쪽을 입력해주세요.",
    );
  });

  it.each(["12.5", "-3", "1e2"])("%s은 거부한다", (endPage) => {
    expect(firstError("endPage", { endPage })).toBe("숫자만 입력해주세요.");
  });

  it("종료 쪽이 시작 쪽보다 작으면 거부한다", () => {
    expect(firstError("endPage", { startPage: "30", endPage: "20" })).toBe(
      "종료 쪽은 시작 쪽보다 작을 수 없어요.",
    );
  });

  it("총 쪽수까지는 되고 넘으면 거부한다", () => {
    expect(parse({ endPage: "200" }).success).toBe(true);
    expect(firstError("endPage", { endPage: "201" })).toBe(
      "총 200쪽을 넘을 수 없어요.",
    );
  });

  it("총 쪽수를 모르면 상한이 없다", () => {
    expect(parse({ endPage: "9999" }, null).success).toBe(true);
  });
});

describe("날짜와 시각", () => {
  it("오늘은 시각과 상관없이 되고 내일은 거부한다", () => {
    expect(parse({ date: new Date(2026, 0, 10, 23, 59) }).success).toBe(true);
    expect(firstError("date", { date: new Date(2026, 0, 11) })).toBe(
      "미래 날짜는 기록할 수 없어요.",
    );
  });

  it("비어 있으면 입력하라고 안내한다", () => {
    expect(firstError("date", { date: undefined })).toBe(
      "날짜를 입력해주세요.",
    );
    expect(firstError("startTime", { startTime: undefined })).toBe(
      "시작 시각을 입력해주세요.",
    );
    expect(firstError("endTime", { endTime: undefined })).toBe(
      "종료 시각을 입력해주세요.",
    );
  });
});

describe("메모", () => {
  it("500자까지 되고 501자는 거부한다", () => {
    expect(parse({ memo: "가".repeat(500) }).success).toBe(true);
    expect(firstError("memo", { memo: "가".repeat(501) })).toBe(
      "메모는 500자까지 쓸 수 있어요.",
    );
  });
});
