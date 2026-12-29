import { expect, it } from "vitest";

import type { BookNoteMaterial } from "../model";
import { appendMaterials } from "./append-materials";

const QUOTE: BookNoteMaterial = {
  id: "quote-1",
  kind: "quote",
  content: "오래 보아야 보인다.",
  source: "5쪽",
};
const MEMO: BookNoteMaterial = {
  id: "memo-1",
  kind: "memo",
  content: "개미가 재밌었다",
  source: "12월 29일",
};

it("인용구는 따옴표로 감싸고, 둘 다 출처를 붙여 한 줄씩 넣는다", () => {
  expect(appendMaterials("", [QUOTE, MEMO])).toBe(
    '"오래 보아야 보인다." (5쪽)\n개미가 재밌었다 (12월 29일)',
  );
});

it("쓰던 글은 남기고 그 뒤에 붙인다. 끝의 빈 줄은 겹치지 않는다", () => {
  expect(appendMaterials("  쓰던 글\n\n", [MEMO])).toBe(
    "  쓰던 글\n개미가 재밌었다 (12월 29일)",
  );
});
