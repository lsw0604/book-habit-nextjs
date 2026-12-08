import type { RecentBook } from "../model";

export const RECENT_BOOKS_STORAGE_KEY = "book-habit:recent-books";
export const MAX_RECENT_BOOKS = 5;

/**
 * 저장 형식이 바뀌거나 사용자가 값을 손댔을 수 있다. 최소한의 모양만 확인하고
 * 어긋나는 항목은 버린다 — 옛 데이터 하나 때문에 화면이 깨지면 안 된다.
 */
export function isRecentBook(value: unknown): value is RecentBook {
  if (typeof value !== "object" || value === null) return false;

  const book = value as Partial<RecentBook>;
  return (
    typeof book.title === "string" &&
    // 예전 버전은 `identifier: { value, type }`로 저장했다. 그런 항목은 여기서 버린다
    // (최대 5권이라 잃는 게 적고, 옮겨 담는 코드를 남길 만큼의 가치가 없다).
    typeof book.isbn === "string" &&
    // 예전 버전은 `authors`를 이미 포맷된 문자열로 저장했다. 문자열에도 `.length`가
    // 있어서 `formatNamesShort`가 글자 수를 사람 수로 읽는다("김영하" → "김 외 2명").
    // 타입만 보고 통과시키면 예외 없이 조용히 틀린 값이 나오므로 배열인지 확인한다.
    Array.isArray(book.authors)
  );
}
