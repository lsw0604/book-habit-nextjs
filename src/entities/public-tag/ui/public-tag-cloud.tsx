import { cn } from "@/shared/lib";

import { layoutTagCloud } from "../lib";
import type { PublicTag, PublicTagWeight } from "../model";

/**
 * 단계별 스타일. 크기·굵기와 함께 색도 단계를 말한다: 로즈(3) → 잉크(2) → 회색(1).
 * **글자 크기·줄 높이는 `TAG_CLOUD_METRICS`와 반드시 같아야 한다.** 배치 계산이 그 값으로
 * 상자 크기를 추정한다.
 */
const WEIGHT_CLASS_NAME: Record<PublicTagWeight, string> = {
  1: "text-sm leading-normal text-muted-foreground",
  2: "text-base leading-[1.6] font-semibold text-title",
  3: "text-xl leading-[1.35] font-bold text-primary",
};

interface PublicTagCloudProps {
  tags: readonly PublicTag[];
  /** 스크린리더용 목록 이름. 화면의 섹션 제목과 맞춘다. */
  label?: string;
  className?: string;
}

/**
 * 인기 태그를 좌표 평면에 흩어 놓은 워드 클라우드. 위치는 `layoutTagCloud`가
 * 글자 수로 크기를 추정해 계산하므로 DOM을 재지 않고, 첫 프레임부터 자리가 확정된다.
 *
 * - 보드는 고정 폭(`TAG_CLOUD_BOARD_WIDTH`) 좌표계를 가운데 정렬한다.
 * - DOM 순서는 많이 붙은 순이라, 화면 위치가 흩어져도 스크린리더는 인기순으로 읽는다.
 *   크기만으로는 차이를 못 읽으므로 개수를 `sr-only`로 싣는다.
 * - 빈 배열·로딩·에러는 호출부(view)가 EmptyState/Skeleton으로 맡는다.
 */
export function PublicTagCloud({
  tags,
  label = "인기 태그",
  className,
}: PublicTagCloudProps) {
  const layout = layoutTagCloud(tags);

  return (
    <ul
      aria-label={label}
      className={cn("relative mx-auto", className)}
      style={{ width: layout.width, height: layout.height }}
    >
      {layout.items.map(({ tag, left, top, width }) => (
        <li
          key={tag.tagId}
          className={cn(
            "absolute text-center break-all",
            WEIGHT_CLASS_NAME[tag.weight],
          )}
          style={{ left, top, width }}
        >
          {tag.value}
          <span className="sr-only">
            , 책 {tag.count.toLocaleString("ko-KR")}권
          </span>
        </li>
      ))}
    </ul>
  );
}
