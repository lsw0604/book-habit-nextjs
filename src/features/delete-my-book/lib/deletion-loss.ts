import type { MyBookDetail } from "@/entities/my-book";

/**
 * 책에 딸린 것들. BE의 `_count`에 없어(`MyBookCountDTO`가 readingLog 하나뿐) 호출부가 따로
 * 조회해 넘긴다. **`undefined`는 없다는 뜻이 아니라 아직 모른다는 뜻이다.**
 */
export interface MyBookExtras {
  tagCount: number | undefined;
  quoteCount: number | undefined;
  hasNote: boolean | undefined;
}

/**
 * 이 항목을 지울 때 **함께 사라지는 것들**을 문장으로 만든다. `null`이면 잃을 게
 * 없다는 뜻이라 호출부가 확인 창 없이 바로 지운다.
 *
 * 매번 뜨는 확인 창은 곧 읽지 않고 누르는 버튼이 된다. 담기만 하고 아무것도 안 한
 * 책까지 붙잡으면 그 마찰이 정작 필요한 순간에 작동하지 않는다.
 *
 * `counts`(독서 기록)만 보지 않는 이유는 별점·진행률도 되돌릴 수 없기
 * 때문이다. 400쪽까지 읽고 별 넷을 준 책이 "독서 기록이 없다"는 이유로 조용히
 * 지워지면 안 된다.
 *
 * 딸린 것이 있는지 아직 모르면 잃을 게 있는 쪽으로 본다. 조회가 늦거나 실패했다고
 * 조용히 지우면 안 된다.
 */
export function getMyBookDeletionLoss(
  myBook: MyBookDetail,
  { tagCount, quoteCount, hasNote }: MyBookExtras,
): string | null {
  const parts = [
    myBook.counts.readingLog > 0
      ? `독서 기록 ${myBook.counts.readingLog}개`
      : null,
    hasNote === false ? null : "독서 노트",
    toCountLoss("인용구", quoteCount, "남긴 인용구"),
    toCountLoss("태그", tagCount, "붙인 태그"),
    myBook.readCount > 0 ? `완독 ${myBook.readCount}회` : null,
    myBook.rating > 0 ? `내 별점 ${myBook.rating}점` : null,
    myBook.currentPage > 0 ? `${myBook.currentPage}쪽까지의 진행` : null,
  ].filter((part) => part !== null);

  return parts.length > 0 ? parts.join(", ") : null;
}

const toCountLoss = (
  name: string,
  count: number | undefined,
  unknownLabel: string,
): string | null => {
  if (count === undefined) return unknownLabel;
  return count > 0 ? `${name} ${count}개` : null;
};
