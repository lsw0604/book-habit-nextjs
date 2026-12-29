"use client";

import { useState } from "react";

import { cn } from "@/shared/lib";
import { Button, Checkbox, DialogFooter } from "@/shared/ui";

import { appendMaterials } from "../lib";
import type { BookNoteMaterial } from "../model";

interface MaterialPickerProps {
  materials: readonly BookNoteMaterial[];
  /** 넣을 칸에 이미 쓴 글. */
  text: string;
  maxLength: number;
  /** 고른 글을 붙인 결과를 넘긴다. */
  onInsert: (text: string) => void;
  onCancel: () => void;
}

const GROUPS: { kind: BookNoteMaterial["kind"]; label: string }[] = [
  { kind: "quote", label: "인용구" },
  { kind: "memo", label: "독서 기록 메모" },
];

/** 모아 둔 인용구와 메모에서 노트에 넣을 것을 고른다. `Dialog` 안에 넣어 쓴다. */
export function MaterialPicker({
  materials,
  text,
  maxLength,
  onInsert,
  onCancel,
}: MaterialPickerProps) {
  const [selectedIds, setSelectedIds] = useState<readonly string[]>([]);

  // 고른 순서가 아니라 목록 순서로 넣는다. 인용구가 쪽 순서로 남는다.
  const selected = materials.filter(({ id }) => selectedIds.includes(id));
  const nextText = appendMaterials(text, selected);
  // 저장할 때와 같은 기준(앞뒤 공백 제외)으로 센다.
  const remaining = maxLength - nextText.trim().length;

  const toggle = (id: string, isSelected: boolean) =>
    setSelectedIds((prev) =>
      isSelected ? [...prev, id] : prev.filter((other) => other !== id),
    );

  return (
    <>
      <div className="-mx-1 flex max-h-[45dvh] flex-col gap-6 overflow-y-auto px-1">
        {GROUPS.map(({ kind, label }) => {
          const items = materials.filter((material) => material.kind === kind);
          if (items.length === 0) return null;

          return (
            <section key={kind} className="flex flex-col gap-1">
              <h3 className="text-sm leading-normal font-semibold text-title">
                {label} {items.length}개
              </h3>
              <ul className="divide-y divide-border">
                {items.map(({ id, content, source }) => (
                  <li key={id}>
                    <label className="flex cursor-pointer items-start gap-3 py-3">
                      <Checkbox
                        className="mt-1"
                        checked={selectedIds.includes(id)}
                        onCheckedChange={(isSelected) => toggle(id, isSelected)}
                      />
                      <span className="flex min-w-0 flex-1 flex-col gap-1">
                        <span className="line-clamp-3 text-base leading-[1.6] wrap-break-word whitespace-pre-line text-foreground">
                          {content}
                        </span>
                        <span className="tabular-nums text-xs leading-[1.4] text-muted-foreground">
                          {source}
                        </span>
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>

      <p
        aria-live="polite"
        className={cn(
          "text-sm leading-normal",
          remaining < 0 ? "text-destructive-text" : "text-muted-foreground",
        )}
      >
        {remaining < 0
          ? `이 칸에 쓸 수 있는 글자보다 ${(-remaining).toLocaleString("ko-KR")}자 많아요.`
          : `남은 글자 ${remaining.toLocaleString("ko-KR")}자`}
      </p>

      <DialogFooter>
        <Button type="button" variant="secondary" onClick={onCancel}>
          취소
        </Button>
        <Button
          type="button"
          disabled={selected.length === 0 || remaining < 0}
          onClick={() => onInsert(nextText)}
        >
          {selected.length > 0 ? `${selected.length}개 넣기` : "넣기"}
        </Button>
      </DialogFooter>
    </>
  );
}
