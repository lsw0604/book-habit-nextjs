"use client";

import { CheckIcon, PlusIcon } from "lucide-react";
import { useWatch, type Control } from "react-hook-form";

import { cn } from "@/shared/lib";
import { Button } from "@/shared/ui";

import { SECTION_SUGGESTIONS, type SectionSuggestion } from "../lib";
import type { SaveBookNoteTemplateFormInput } from "../model";

const TITLE_ID = "template-section-suggestions";

interface SectionSuggestionsProps {
  control: Control<SaveBookNoteTemplateFormInput>;
  disabled: boolean;
  onPick: (suggestion: SectionSuggestion) => void;
}

/** 무엇을 적을지 막막할 때 눌러서 담는 칸. */
export function SectionSuggestions({
  control,
  disabled,
  onPick,
}: SectionSuggestionsProps) {
  const sections = useWatch({ control, name: "sections" });
  const labels = new Set(sections.map((section) => section?.label.trim()));

  return (
    <div role="group" aria-labelledby={TITLE_ID} className="mt-4">
      <p
        id={TITLE_ID}
        className="text-[0.8125rem] leading-5 text-muted-foreground"
      >
        눌러서 담기
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        {SECTION_SUGGESTIONS.map((suggestion) => {
          const isPicked = labels.has(suggestion.label);

          return (
            <Button
              key={suggestion.label}
              type="button"
              variant="secondary"
              size="sm"
              className={cn(
                "rounded-full font-normal",
                isPicked &&
                  "cursor-default bg-transparent text-muted-foreground hover:bg-transparent",
              )}
              // 담은 것을 없애거나 `disabled`로 막으면 포커스를 잃고, 옆의 것이 밀려와 잘못 눌린다.
              aria-disabled={isPicked}
              disabled={disabled}
              onClick={(event) => {
                // 담으면 목록이 길어져 버튼이 밀린다. 더블클릭의 두 번째가 다른 버튼을 누르지 않게 한다.
                if (isPicked || event.detail > 1) return;
                onPick(suggestion);
              }}
            >
              {isPicked ? <CheckIcon /> : <PlusIcon />}
              {suggestion.label}
              <span className="sr-only">{isPicked ? " 담음" : " 담기"}</span>
            </Button>
          );
        })}
      </div>
    </div>
  );
}
