import type { PublicTagDTO } from "../api";
import type { PublicTag, PublicTagWeight } from "../model";

/** 상위 20%는 3단계, 50%까지는 2단계, 나머지는 1단계. */
const TOP_RATIO = 0.2;
const MIDDLE_RATIO = 0.5;

/** 내림차순 정렬된 개수 배열에서 상위 `ratio` 지점의 값. */
function countAt(sortedCounts: readonly number[], ratio: number): number {
  const index = Math.max(0, Math.ceil(sortedCounts.length * ratio) - 1);
  return sortedCounts[index];
}

/**
 * 개수의 절대값이 아니라 **순위**로 단계를 나눈다. 태그 하나가 압도적으로 많으면
 * 비율 기준으로는 나머지가 전부 1단계로 뭉개지기 때문이다.
 *
 * 최솟값과 같은 개수는 항상 1단계다 — 전부 동점이면 강조할 것이 없는데, 순위
 * 기준만으로는 전부 3단계가 되어 버린다.
 */
function toWeights(
  counts: readonly number[],
): (count: number) => PublicTagWeight {
  const sorted = [...counts].sort((a, b) => b - a);
  const min = sorted[sorted.length - 1];
  const topCut = countAt(sorted, TOP_RATIO);
  const middleCut = countAt(sorted, MIDDLE_RATIO);

  return (count) => {
    if (count === min) return 1;
    if (count >= topCut) return 3;
    if (count >= middleCut) return 2;
    return 1;
  };
}

/**
 * `tagId`로 정해지는 의사 난수(32비트 정수). 렌더마다 같은 값이어야 한다 —
 * `Math.random()`이면 서버·클라이언트 렌더가 달라 하이드레이션이 깨지고,
 * 새로고침마다 배치가 바뀌어 위치로 기억할 수 없다.
 */
export function scatterKey(tagId: number): number {
  return Math.imul(tagId, 2654435761) >>> 0;
}

/**
 * 클라우드용 선택자. 많이 붙은 순으로 정렬한다 — 화면 위치는 `layoutTagCloud`가
 * 정하고, 이 순서는 DOM(= 스크린리더가 읽는) 순서가 된다. 모듈 레벨에 둬 참조를
 * 고정한다(인라인 화살표는 렌더마다 새 함수라 TanStack Query가 재사용 못 한다).
 */
export const selectPublicTagCloud = (data: PublicTagDTO[]): PublicTag[] => {
  if (data.length === 0) return [];

  const getWeight = toWeights(data.map(({ count }) => count));

  return data
    .map((dto) => ({
      tagId: dto.tagId,
      value: dto.value,
      count: dto.count,
      weight: getWeight(dto.count),
    }))
    .sort((a, b) => b.count - a.count || a.tagId - b.tagId);
};
