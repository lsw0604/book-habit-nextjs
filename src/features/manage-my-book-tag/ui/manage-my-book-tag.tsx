"use client";

import { XIcon } from "lucide-react";
import { useRef, useState } from "react";

import { MyBookTagList, type MyBookTag } from "@/entities/my-book-tag";
import { Button, FieldError } from "@/shared/ui";

import { useDeleteMyBookTag } from "../hooks";
import { CreateMyBookTagForm } from "./create-my-book-tag-form";

interface ManageMyBookTagProps {
  myBookId: number;
  tags: readonly MyBookTag[];
}

/** 서재의 책 한 권에 태그를 붙이고 뗀다. 다시 붙일 수 있어 떼기 전에 확인하지 않는다. */
export function ManageMyBookTag({ myBookId, tags }: ManageMyBookTagProps) {
  const { mutateAsync, isPending, error } = useDeleteMyBookTag();
  const isRemovingRef = useRef(false);
  /**
   * 뗀 태그는 목록을 다시 불러올 때까지 화면에 남는다. 그 사이에 또 누르면 이미 없는
   * 연결을 지워 404가 나므로 버튼을 막아 둔다.
   */
  const [removedIds, setRemovedIds] = useState<ReadonlySet<number>>(new Set());

  const remove = async (id: number) => {
    if (isRemovingRef.current) return;
    isRemovingRef.current = true;

    try {
      await mutateAsync({ id, myBookId });
      setRemovedIds((previous) => new Set(previous).add(id));
    } catch {
      // 문구는 아래에서 뮤테이션의 `error`로 그린다.
    } finally {
      isRemovingRef.current = false;
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {tags.length > 0 && (
        <MyBookTagList
          tags={tags}
          renderActions={(tag) => (
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`${tag.value} 태그 제거`}
              className="-my-2 text-muted-foreground"
              disabled={isPending || removedIds.has(tag.id)}
              onClick={() => remove(tag.id)}
            >
              <XIcon />
            </Button>
          )}
        />
      )}

      {error && !error.isCanceled && (
        <FieldError className="whitespace-pre-line">
          {error.userMessage}
        </FieldError>
      )}

      <CreateMyBookTagForm myBookId={myBookId} attachedTags={tags} />
    </div>
  );
}
