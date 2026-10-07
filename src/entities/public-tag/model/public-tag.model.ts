/**
 * 클라우드에서의 강조 단계. 글자 크기를 개수에 비례시키지 않고 3단계로 끊는다 —
 * 연속값이면 DESIGN.md ③ 타이포 스케일 밖의 크기를 발명하게 된다.
 */
export type PublicTagWeight = 1 | 2 | 3;

export interface PublicTag {
  tagId: number;
  value: string;
  count: number;
  weight: PublicTagWeight;
}
