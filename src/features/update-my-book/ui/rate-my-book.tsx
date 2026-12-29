"use client";

import { MY_BOOK_STATUS, type MyBookDetail } from "@/entities/my-book";
import { FieldError, RatingInput } from "@/shared/ui";

import { useUpdateMyBook } from "../hooks";

/**
 * 내 별점. 고르는 즉시 저장한다.
 *
 * 다 읽은 책에만 묻는다. 다시 읽기 시작해 상태가 바뀌어도 이미 매긴 별점은 남으므로, 그때는
 * 고치거나 지울 수 있게 계속 보인다.
 */
export function RateMyBook({ myBook }: { myBook: MyBookDetail }) {
  const { mutate, isPending, error } = useUpdateMyBook();

  if (myBook.status !== MY_BOOK_STATUS.READ && myBook.rating === 0) return null;

  return (
    <div className="flex flex-col gap-1">
      <RatingInput
        aria-label="내 별점"
        prompt="이 책은 어땠나요?"
        value={myBook.rating}
        disabled={isPending}
        onChange={(rating) => mutate({ id: myBook.id, payload: { rating } })}
      />
      {error && !error.isCanceled ? (
        <FieldError>{error.userMessage}</FieldError>
      ) : null}
    </div>
  );
}
