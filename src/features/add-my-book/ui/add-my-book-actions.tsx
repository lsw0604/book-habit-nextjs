import { MY_BOOK_STATUS_OPTIONS, MyBookButton } from "@/entities/my-book";

import { useAddMyBook } from "../hooks";

/**
 * 아직 서재에 없는 책을 담는 3버튼. `MyBookShelfStatus`가 미담김 갈래에서 쓴다.
 *
 * `UpdateMyBookActions`와 **같은 3등분 grid**를 쓴다 — 담는 순간 이 자리가 그쪽으로
 * 교체되므로 골격이 다르면 화면이 튄다. 버튼 목록도 `entities/my-book`의
 * `MY_BOOK_STATUS_OPTIONS`를 함께 참조해 라벨·아이콘이 갈라지지 않게 한다.
 */
export function AddMyBookActions({ isbn }: { isbn: string }) {
  const { mutate, isPending } = useAddMyBook();

  return (
    <div className="grid w-full grid-cols-3 rounded-md bg-muted p-[3px]">
      {MY_BOOK_STATUS_OPTIONS.map(({ status, icon, label }) => (
        <MyBookButton
          key={status}
          icon={icon}
          label={label}
          disabled={isPending}
          onClick={() => mutate({ isbn, status })}
        />
      ))}
    </div>
  );
}
