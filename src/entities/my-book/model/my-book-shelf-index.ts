import type { MyBookStatus } from "./my-book.model";

/** 서재에 담긴 책 하나를 ISBN으로 찾았을 때 필요한 만큼만. */
export interface MyBookShelfEntry {
  myBookId: number;
  status: MyBookStatus;
}

/**
 * ISBN-13 → 내 서재 항목. 검색 결과처럼 서재 밖에서 온 책 목록에 "이미 담은 책"
 * 표시를 붙일 때 쓴다.
 *
 * 맵에 없다고 해서 "안 담았다"고 단정하지 않는다. 서재가 목록 한도(2000권)를
 * 넘으면 일부가 빠지고, 같은 책의 다른 판본(다른 ISBN)도 여기서는 다른 책이다.
 * 그래서 이 맵으로는 "담았다"는 표시만 하고, "안 담았다"는 표시는 하지 않는다.
 */
export type MyBookShelfIndex = ReadonlyMap<string, MyBookShelfEntry>;
