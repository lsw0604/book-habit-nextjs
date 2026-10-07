/** 태그 자체(`TagResponseDto`). BE가 초성 검색용 `chosung` 컬럼은 빼고 내려준다. */
export interface TagDTO {
  id: number;
  value: string;
}

/** `GET /api/my-book-tag` 아이템(`MyBookTagResponseDto`). `POST` 응답도 같은 모양이다. */
export interface MyBookTagDTO {
  /** 서재 항목–태그 연결의 PK. 태그 제거(`DELETE /api/my-book-tag/{id}`)는 이 값을 쓴다. */
  id: number;
  myBookId: number;
  tag: TagDTO;
  createdAt: string;
}
