/**
 * 서재 항목에 붙은 태그 한 개. DTO의 중첩 `tag`를 펼쳤다.
 *
 * `id`와 `tagId`를 둘 다 들고 있는 이유: 제거는 연결(`id`)을 지우고, 태그 자체
 * (`tagId`)는 다른 책에서 재사용하려고 BE가 남겨 둔다 — 둘은 다른 값이다.
 */
export interface MyBookTag {
  id: number;
  myBookId: number;
  tagId: number;
  value: string;
}
