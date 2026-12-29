import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import type { MyBookDetail } from "@/entities/my-book";

import { DeleteMyBookDialog } from "./delete-my-book-dialog";

const EMPTY = { rating: 0, currentPage: 0, readCount: 0 };

it.each([
  [{ ...EMPTY, rating: 4 }, 0, 0, "내 별점 4점도 함께 삭제됩니다."],
  [{ ...EMPTY, currentPage: 120 }, 0, 0, "120쪽까지의 진행도 함께 삭제됩니다."],
  [
    { ...EMPTY, rating: 4 },
    12,
    2,
    "독서 기록 12개, 태그 2개, 내 별점 4점도 함께 삭제됩니다.",
  ],
])(
  "무엇이 함께 사라지는지 자연스러운 문장으로 알린다",
  (book, readingLog, tagCount, text) => {
    render(
      <DeleteMyBookDialog
        myBook={{ ...book, counts: { readingLog } } as MyBookDetail}
        tagCount={tagCount}
        onConfirm={vi.fn()}
        onCancel={vi.fn()}
      />,
    );

    expect(
      screen.getByText((content) => content.startsWith(text)),
    ).toBeTruthy();
  },
);
