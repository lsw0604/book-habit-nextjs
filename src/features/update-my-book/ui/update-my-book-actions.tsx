"use client";

import {
  MY_BOOK_STATUS_OPTIONS,
  MyBookButton,
  type MyBookDetail,
} from "@/entities/my-book";

import { useUpdateMyBook } from "../hooks";

interface UpdateMyBookActionsProps {
  myBook: MyBookDetail;
  onRequestDelete: () => void;
  disabled?: boolean;
}

export function UpdateMyBookActions({
  myBook,
  onRequestDelete,
  disabled,
}: UpdateMyBookActionsProps) {
  const { mutate, isPending } = useUpdateMyBook();

  return (
    <div className="grid w-full grid-cols-3 rounded-md bg-muted p-[3px]">
      {MY_BOOK_STATUS_OPTIONS.map(({ status, icon, label }) => {
        const isActive = myBook.status === status;

        return (
          <MyBookButton
            key={status}
            icon={icon}
            label={label}
            isActive={isActive}
            disabled={disabled || isPending}
            aria-label={
              isActive ? `${label} — 다시 누르면 서재에서 빼기` : undefined
            }
            onClick={() =>
              isActive
                ? onRequestDelete()
                : mutate({ id: myBook.id, payload: { status } })
            }
          />
        );
      })}
    </div>
  );
}
