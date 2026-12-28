/** `POST /api/my-book-tag` 바디(`CreateMyBookTagDto`). */
export interface RequestCreateMyBookTagDTO {
  myBookId: number;
  /** 1~30자. 없는 값이면 서버가 태그를 새로 만들어 붙인다. */
  tagValue: string;
}
