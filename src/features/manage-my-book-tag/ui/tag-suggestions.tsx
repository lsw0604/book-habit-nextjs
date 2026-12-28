"use client";

import type { MyBookTag } from "@/entities/my-book-tag";
import { useFetchTags } from "@/entities/tag";
import { cn } from "@/shared/lib";
import { Button } from "@/shared/ui";

interface TagSuggestionsProps {
  /** 비어 있지 않은 검색어. 비면 서버가 전체 목록을 주므로 호출부가 그리지 않는다. */
  query: string;
  attachedTags: readonly MyBookTag[];
  disabled: boolean;
  onSelect: (tagValue: string) => void;
}

/** 추천은 입력을 돕는 것이라 불러오지 못하면 안내 없이 비운다. 직접 입력해 붙일 수 있다. */
export function TagSuggestions({
  query,
  attachedTags,
  disabled,
  onSelect,
}: TagSuggestionsProps) {
  const { data = [], isPlaceholderData } = useFetchTags({ query });

  const attachedTagIds = new Set(attachedTags.map(({ tagId }) => tagId));
  const suggestions = data.filter(({ id }) => !attachedTagIds.has(id));

  if (suggestions.length === 0) return null;

  return (
    <ul
      aria-label="추천 태그"
      aria-busy={isPlaceholderData}
      className={cn(
        "flex flex-wrap gap-1 transition-opacity duration-150",
        isPlaceholderData && "opacity-60",
      )}
    >
      {suggestions.map(({ id, value }) => (
        <li key={id} className="min-w-0">
          <Button
            variant="ghost"
            size="sm"
            // 태그 값은 띄어쓰기 없이 30자까지 올 수 있어 좁은 화면에서 줄을 바꾼다.
            className="max-w-full shrink text-left break-all whitespace-normal"
            disabled={disabled}
            onClick={() => onSelect(value)}
          >
            #{value}
          </Button>
        </li>
      ))}
    </ul>
  );
}
