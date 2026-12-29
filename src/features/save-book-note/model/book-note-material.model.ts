/**
 * 노트에 옮겨 적을 수 있게 모아 둔 글 하나.
 *
 * 노트와 연결하지 않고 **글로 복사한다.** 노트는 가져온 문장을 내 말로 고쳐 쓰는 자리라,
 * 원본을 고치거나 지워도 노트는 그대로여야 한다.
 */
export interface BookNoteMaterial {
  /** 종류까지 넣어 만든 값. 인용구와 메모는 ID가 겹칠 수 있다. */
  id: string;
  kind: "quote" | "memo";
  content: string;
  /** `5쪽`, `12월 29일`처럼 어디서 왔는지. */
  source: string;
}
