/** 책에서 옮겨 적은 문장 하나. */
export interface Quote {
  id: number;
  myBookId: number;
  page: number;
  content: string;
}
