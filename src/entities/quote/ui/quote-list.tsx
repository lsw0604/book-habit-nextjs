import type { ReactNode } from "react";

import type { Quote } from "../model";

interface QuoteListProps {
  quotes: readonly Quote[];
  /** 항목 우측 액션 슬롯(수정·삭제 등). */
  renderActions?: (quote: Quote) => ReactNode;
}

/**
 * 인용구 목록. 옮겨 적은 문장이 주인공이라 본문 크기로 두고 줄바꿈도 그대로 살린다.
 * 빈 배열·로딩·에러 처리는 호출부가 맡는다.
 */
export function QuoteList({ quotes, renderActions }: QuoteListProps) {
  return (
    <ul className="divide-y divide-border">
      {quotes.map((quote) => (
        <li key={quote.id} className="flex items-start gap-2 py-4 first:pt-0">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <blockquote className="text-base leading-[1.6] wrap-break-word whitespace-pre-wrap text-foreground">
              {quote.content}
            </blockquote>
            <p className="tabular-nums text-xs leading-[1.4] text-muted-foreground">
              {quote.page}쪽
            </p>
          </div>

          {renderActions ? (
            <div className="flex shrink-0 items-center">
              {renderActions(quote)}
            </div>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
