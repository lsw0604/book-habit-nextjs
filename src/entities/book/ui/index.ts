/*
 * 상세 블록은 `BookOverview`만 공개한다. 그 안의 `BookDetailHeader`·`BookInfoTable`은
 * 내부 부품이다 — 표만 따로 가져다 쓰면 쪽수 옆의 YES24 출처 표기(약관 제6조)가
 * 빠질 수 있어서, 둘을 함께 묶는 `BookOverview`로만 그리게 한다.
 */
export * from "./book-overview";
export * from "./book-card";
