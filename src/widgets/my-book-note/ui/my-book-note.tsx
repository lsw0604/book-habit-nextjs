"use client";

import { NotebookPenIcon, PencilIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";

import {
  BookNoteContent,
  useFetchBookNote,
  type BookNote,
} from "@/entities/book-note";
import { DeleteBookNoteDialog } from "@/features/delete-book-note";
import { SaveBookNoteForm } from "@/features/save-book-note";
import { Button, EmptyState, QueryState, Skeleton } from "@/shared/ui";

import { useBookNoteMaterials } from "../hooks";
import { describeMaterials } from "../lib";

interface MyBookNoteProps {
  myBookId: number;
}

/** 책 한 권의 독서 노트. 쓰거나 고칠 때는 노트 자리가 폼으로 바뀐다. */
export function MyBookNote({ myBookId }: MyBookNoteProps) {
  const { data: note, error, isPending, refetch } = useFetchBookNote(myBookId);
  const [isEditing, setIsEditing] = useState(false);
  const [deletingNote, setDeletingNote] = useState<BookNote | null>(null);

  return (
    <QueryState
      isPending={isPending}
      // `null`은 아직 안 쓴 것이다. 다시 불러오기만 실패하면 보던 노트를 계속 보여준다.
      isError={note === undefined}
      error={error}
      onRetry={refetch}
      errorTitle="독서 노트를 불러오지 못했어요"
      skeleton={<MyBookNoteSkeleton />}
    >
      {isEditing ? (
        <BookNoteEditor
          myBookId={myBookId}
          note={note ?? null}
          onClose={() => setIsEditing(false)}
        />
      ) : note ? (
        <div className="flex flex-col gap-4">
          <div className="flex gap-2 self-end">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsEditing(true)}
            >
              <PencilIcon />
              수정
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground"
              onClick={() => setDeletingNote(note)}
            >
              <Trash2Icon />
              삭제
            </Button>
          </div>
          <BookNoteContent note={note} />
        </div>
      ) : (
        <EmptyBookNote myBookId={myBookId} onStart={() => setIsEditing(true)} />
      )}

      <DeleteBookNoteDialog
        note={deletingNote}
        onCancel={() => setDeletingNote(null)}
        onDeleted={() => setDeletingNote(null)}
      />
    </QueryState>
  );
}

/*
 * 가져올 글은 쓰기 전과 쓰는 동안에만 필요하다. 아래 둘로 나눠, 이미 쓴 노트를 볼 때는
 * 독서 기록을 전부 불러오지 않게 한다.
 */

function BookNoteEditor({
  myBookId,
  note,
  onClose,
}: {
  myBookId: number;
  note: BookNote | null;
  onClose: () => void;
}) {
  const materials = useBookNoteMaterials(myBookId);

  return (
    <SaveBookNoteForm
      myBookId={myBookId}
      note={note}
      materials={materials}
      onSaved={onClose}
      onCancel={onClose}
    />
  );
}

function EmptyBookNote({
  myBookId,
  onStart,
}: {
  myBookId: number;
  onStart: () => void;
}) {
  const materials = useBookNoteMaterials(myBookId);

  return (
    <EmptyState
      icon={NotebookPenIcon}
      title="아직 독서 노트가 없어요"
      description={describeMaterials(materials)}
    >
      <Button variant="ghost" size="sm" onClick={onStart}>
        <PencilIcon />
        노트 쓰기
      </Button>
    </EmptyState>
  );
}

function MyBookNoteSkeleton() {
  return (
    <div
      aria-busy
      aria-label="독서 노트를 불러오는 중"
      className="flex flex-col gap-2"
    >
      <Skeleton className="h-5 w-24" />
      <Skeleton className="h-16 w-full" />
    </div>
  );
}
