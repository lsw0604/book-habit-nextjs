import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import type { MyBookDetail } from "@/entities/my-book";

import type { MyBookExtras } from "../lib";
import { DeleteMyBookDialog } from "./delete-my-book-dialog";

const EMPTY = { rating: 0, currentPage: 0, readCount: 0 };
const NO_EXTRAS: MyBookExtras = { tagCount: 0, quoteCount: 0, hasNote: false };

it.each([
  [{ ...EMPTY, rating: 4 }, 0, NO_EXTRAS, "내 별점 4점도 함께 삭제됩니다."],
  [
    { ...EMPTY, currentPage: 120 },
    0,
    NO_EXTRAS,
    "120쪽까지의 진행도 함께 삭제됩니다.",
  ],
  [
    { ...EMPTY, rating: 4 },
    12,
    { tagCount: 2, quoteCount: 3, hasNote: true },
    "독서 기록 12개, 독서 노트, 인용구 3개, 태그 2개, 내 별점 4점도 함께 삭제됩니다.",
  ],
  // 조회가 끝나지 않았으면 개수 없이 알린다. 없는 것으로 치면 조용히 지워진다.
  [
    EMPTY,
    0,
    { tagCount: undefined, quoteCount: undefined, hasNote: undefined },
    "독서 노트, 남긴 인용구, 붙인 태그도 함께 삭제됩니다.",
  ],
])(
  "무엇이 함께 사라지는지 자연스러운 문장으로 알린다",
  (book, readingLog, extras, text) => {
    render(
      <DeleteMyBookDialog
        myBook={{ ...book, counts: { readingLog } } as MyBookDetail}
        extras={extras}
        onConfirm={vi.fn()}
        onCancel={vi.fn()}
      />,
    );

    expect(
      screen.getByText((content) => content.startsWith(text)),
    ).toBeTruthy();
  },
);
