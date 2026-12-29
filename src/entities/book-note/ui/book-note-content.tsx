import { formatDate } from "@/shared/lib";

import type { BookNote } from "../model";

interface BookNoteContentProps {
  note: BookNote;
}

/** 노트 본문. 쓰지 않은 칸은 빈자리로 남기지 않고 뺀다. */
export function BookNoteContent({ note }: BookNoteContentProps) {
  const written = note.sections.filter(({ content }) => content !== "");

  return (
    <div className="flex flex-col gap-4">
      {written.map(({ key, label, content }) => (
        <div key={key} className="flex flex-col gap-1">
          <h3 className="text-sm leading-normal font-medium text-title">
            {label}
          </h3>
          <p className="text-base leading-[1.6] wrap-break-word whitespace-pre-wrap text-foreground">
            {content}
          </p>
        </div>
      ))}
      <p className="text-xs leading-[1.4] font-medium text-muted-foreground">
        {formatDate(note.updatedAt, "medium")} 수정
      </p>
    </div>
  );
}
