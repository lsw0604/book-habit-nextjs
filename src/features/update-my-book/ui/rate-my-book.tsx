"use client";

import { useRef, useState, type MouseEvent } from "react";
import { flushSync } from "react-dom";

import { MY_BOOK_STATUS, type MyBookDetail } from "@/entities/my-book";
import {
  Button,
  FieldError,
  RatingInput,
  type RatingInputHandle,
} from "@/shared/ui";

import { useUpdateMyBook } from "../hooks";

/** 더블클릭으로 보는 간격(ms). 운영체제의 기본값과 같다. */
const DOUBLE_CLICK_MS = 500;

/**
 * 완독과 내 별점. 별을 고르면 바로 저장한다.
 *
 * 다 읽지 않은 책은 "다 읽었어요"를 눌러야 별이 열리고, 별을 고르면 완독과 별점을 함께
 * 저장한다. 다시 읽는 책은 예전 별점이 남아 있어, 열지 않고 고치면 별점만 바뀐다.
 * 별점을 지워도 완독은 풀지 않는다. 읽은 사실은 그대로다.
 */
export function RateMyBook({ myBook }: { myBook: MyBookDetail }) {
  const { mutate, reset, isPending, isSuccess, error } = useUpdateMyBook();
  const [isOpen, setIsOpen] = useState(false);
  const ratingRef = useRef<RatingInputHandle>(null);
  const openButtonRef = useRef<HTMLButtonElement>(null);
  const openedAtRef = useRef(0);

  const isRead = myBook.status === MY_BOOK_STATUS.READ;
  // 실패하면 상태만 되돌아와 별이 다시 열리게, 저장된 뒤에만 끈다. `onSuccess`에서 끄면 완독이
  // 화면에 그려지기 전에 꺼질 수 있고, 그 사이 별이 사라졌다 생기면서 포커스를 잃는다.
  if (isOpen && isRead && isSuccess) setIsOpen(false);

  const isAsking = isOpen && !isRead;
  const hasRating = myBook.rating > 0;

  // 포커스는 여기서 바로 옮긴다. effect로 옮기면 실패해서 별이 다시 열릴 때도 빼앗는다.
  const open = (event: MouseEvent) => {
    openedAtRef.current = event.timeStamp;
    // 별점을 고치다 난 오류가 남아 있으면 완독에 실패한 것처럼 보인다.
    if (!isPending) reset();
    flushSync(() => setIsOpen(true));
    ratingRef.current?.focus();
  };

  const close = () => {
    reset();
    flushSync(() => setIsOpen(false));
    openButtonRef.current?.focus();
  };

  const finish = (rating?: number) =>
    mutate({
      id: myBook.id,
      payload: {
        status: MY_BOOK_STATUS.READ,
        ...(rating !== undefined && { rating }),
      },
    });

  return (
    <div
      className="flex flex-col gap-1"
      // 별은 누른 버튼 자리에 열린다. 더블클릭이나 길게 누른 Enter가 그 별에 이어지면 고르지
      // 않은 별점으로 완독되고, 늘어난 완독 횟수는 되돌릴 수 없다. 키보드 클릭은 detail이 0이다.
      onClickCapture={(event) => {
        const sinceOpened = event.timeStamp - openedAtRef.current;
        if (isAsking && event.detail > 0 && sinceOpened < DOUBLE_CLICK_MS) {
          event.stopPropagation();
        }
      }}
      onKeyDownCapture={(event) => {
        if (event.key === "Enter" && event.repeat) event.preventDefault();
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && isAsking && !isPending) close();
      }}
    >
      {/* 상태마다 따로 그리면 완독되는 순간 별이 새로 만들어져 포커스를 잃는다. */}
      {isRead || isAsking || hasRating ? (
        <RatingInput
          ref={ratingRef}
          aria-label="내 별점"
          prompt="이 책은 어땠나요?"
          // 예전 별점을 넘기면 같은 별점을 다시 줄 수 없다.
          value={isAsking ? 0 : myBook.rating}
          disabled={isPending}
          onChange={(rating) =>
            isAsking
              ? finish(rating)
              : mutate({ id: myBook.id, payload: { rating } })
          }
        />
      ) : null}

      {isAsking ? (
        <div className="-ml-3 flex">
          <Button
            variant="ghost"
            size="sm"
            aria-disabled={isPending}
            onClick={() => {
              if (isPending) return;
              // 저장하면 이 버튼이 사라진다. 포커스가 문서 처음으로 튀지 않게 먼저 옮긴다.
              ratingRef.current?.focus(myBook.rating || 1);
              finish();
            }}
          >
            {hasRating ? "별점 그대로 완독" : "별점 없이 완독"}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            aria-disabled={isPending}
            onClick={() => {
              if (!isPending) close();
            }}
          >
            취소
          </Button>
        </div>
      ) : null}

      {!isRead && !isOpen ? (
        <Button
          ref={openButtonRef}
          variant="secondary"
          size="sm"
          className="self-start"
          onClick={open}
        >
          다 읽었어요
        </Button>
      ) : null}

      {error && !error.isCanceled ? (
        <FieldError>{error.userMessage}</FieldError>
      ) : null}
    </div>
  );
}
