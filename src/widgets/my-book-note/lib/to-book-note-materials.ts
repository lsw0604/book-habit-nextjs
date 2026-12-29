import type { Quote } from "@/entities/quote";
import type { ReadingLogSummary } from "@/entities/reading-log";
import type { BookNoteMaterial } from "@/features/save-book-note";
import { formatDate } from "@/shared/lib";

/**
 * 인용구와 독서 기록 메모를 노트에 넣을 글로 모은다. 메모가 없는 기록은 옮길 글이 없어
 * 뺀다. 메모는 서버가 최신순으로 주는 것을 읽은 순서로 뒤집어 인용구(쪽 순서)와 맞춘다.
 */
export const toBookNoteMaterials = (
  quotes: readonly Quote[],
  logs: readonly ReadingLogSummary[],
): BookNoteMaterial[] => [
  ...quotes.map(({ id, content, page }): BookNoteMaterial => ({
    id: `quote-${id}`,
    kind: "quote",
    content,
    source: `${page}쪽`,
  })),
  ...logs
    .flatMap(({ id, memo, date }): BookNoteMaterial[] => {
      const content = memo?.trim();
      if (!content) return [];

      return [
        {
          id: `memo-${id}`,
          kind: "memo",
          content,
          source: formatDate(date, "monthDay"),
        },
      ];
    })
    .reverse(),
];

/** 빈 노트에서 무엇으로 시작할 수 있는지. 모아 둔 것이 없으면 `undefined`다. */
export const describeMaterials = (
  materials: readonly BookNoteMaterial[],
): string | undefined => {
  const count = (kind: BookNoteMaterial["kind"]) =>
    materials.filter((material) => material.kind === kind).length;
  const quoteCount = count("quote");
  const memoCount = count("memo");

  const names = [
    quoteCount > 0 ? `인용구 ${quoteCount}개` : null,
    memoCount > 0 ? `메모 ${memoCount}개` : null,
  ].filter((name) => name !== null);

  return names.length > 0
    ? `모아 둔 ${names.join("와 ")}로 시작할 수 있어요.`
    : undefined;
};
