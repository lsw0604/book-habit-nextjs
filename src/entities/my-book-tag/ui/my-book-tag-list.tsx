import { TagIcon } from "lucide-react";
import type { ReactNode } from "react";

import type { MyBookTag } from "../model";

interface MyBookTagListProps {
  tags: readonly MyBookTag[];
  /** 태그마다 뒤에 붙는 액션 슬롯(제거 버튼 등). entities는 features를 참조할 수 없어(architecture.md 골든룰 2) 자리만 비워둔다. */
  renderActions?: (tag: MyBookTag) => ReactNode;
}

/**
 * 서재 항목에 붙은 태그를 한 줄 메타 정보로 나열한다.
 *
 * 알약형 배지로 감싸지 않고 아이콘 + `#값` 텍스트로만 쓴다 — 태그는 읽기 전용
 * 메타 값이라 배경을 채울 이유가 없고(DESIGN.md ④ Badge), 이 프로젝트는 칩 UI를
 * 걷어내는 중이다. 빈 배열·로딩·에러는 호출부(view)가 EmptyState/Skeleton으로 맡는다.
 */
export function MyBookTagList({ tags, renderActions }: MyBookTagListProps) {
  return (
    <div className="flex items-start gap-2 text-sm leading-normal text-muted-foreground">
      {/* 첫 줄 텍스트와 세로 중앙을 맞춘다(14px × 1.5 = 21px 줄 높이). */}
      <TagIcon
        size={16}
        strokeWidth={2}
        className="mt-0.5 shrink-0"
        aria-hidden
      />
      <ul
        aria-label="태그"
        className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1"
      >
        {tags.map((tag) => (
          <li key={tag.id} className="inline-flex min-w-0 items-center gap-1">
            <span className="break-all">#{tag.value}</span>
            {renderActions?.(tag)}
          </li>
        ))}
      </ul>
    </div>
  );
}
