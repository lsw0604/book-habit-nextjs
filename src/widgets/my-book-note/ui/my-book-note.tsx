"use client";

import { NotebookPenIcon, PencilIcon, Trash2Icon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import {
  BookNoteContent,
  useFetchBookNote,
  type BookNote,
  type CustomBookNoteTemplate,
} from "@/entities/book-note";
import { DeleteBookNoteDialog } from "@/features/delete-book-note";
import { DeleteBookNoteTemplateDialog } from "@/features/delete-book-note-template";
import {
  keepBookNoteDraft,
  readBookNoteDraft,
  removeBookNoteDraft,
  SaveBookNoteForm,
  type BookNoteDraft,
} from "@/features/save-book-note";
import { Button, EmptyState, QueryState, Section, Skeleton } from "@/shared/ui";

import { useBookNoteMaterials } from "../hooks";
import { describeMaterials } from "../lib";

interface MyBookNoteProps {
  myBookId: number;
}

/** 책 한 권의 독서 노트. 쓰거나 고칠 때는 노트 자리가 폼으로 바뀐다. */
export function MyBookNote({ myBookId }: MyBookNoteProps) {
  const { data: note, error, isPending, refetch } = useFetchBookNote(myBookId);
  // 기록법 페이지에 다녀왔으면 쓰던 노트로 바로 연다. 이 위젯은 책 정보를 받은 뒤에만 그려져
  // 서버에서 실행되지 않는다.
  const [draft, setDraft] = useState(() => readBookNoteDraft(myBookId));
  const [isEditing, setIsEditing] = useState(draft !== null);
  const [deletingNote, setDeletingNote] = useState<BookNote | null>(null);

  // 읽으면서 지우지 않는다. StrictMode는 초깃값을 두 번 구해 두 번째가 빈 값을 읽는다.
  useEffect(() => removeBookNoteDraft(myBookId), [myBookId]);

  const closeEditor = () => {
    setIsEditing(false);
    setDraft(null);
  };

  const actions =
    note && !isEditing ? (
      <div className="-mr-3 flex">
        <Button variant="ghost" size="sm" onClick={() => setIsEditing(true)}>
          <PencilIcon />
          수정
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setDeletingNote(note)}>
          <Trash2Icon />
          삭제
        </Button>
      </div>
    ) : null;

  return (
    <Section title="독서 노트" action={actions}>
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
            draft={draft}
            onClose={closeEditor}
          />
        ) : note ? (
          <BookNoteContent note={note} />
        ) : (
          <EmptyBookNote
            myBookId={myBookId}
            onStart={() => setIsEditing(true)}
          />
        )}
      </QueryState>

      <DeleteBookNoteDialog
        note={deletingNote}
        onCancel={() => setDeletingNote(null)}
        onDeleted={() => setDeletingNote(null)}
      />
    </Section>
  );
}

/** 노트 폼과 기록법 삭제 창. 만들기와 수정은 페이지로 떠난다. */
function BookNoteEditor({
  myBookId,
  note,
  draft,
  onClose,
}: {
  myBookId: number;
  note: BookNote | null;
  draft: BookNoteDraft | null;
  onClose: () => void;
}) {
  const router = useRouter();
  const materials = useBookNoteMaterials(myBookId);
  const [deleting, setDeleting] = useState<{
    template: CustomBookNoteTemplate;
    hasUnsavedText: boolean;
  } | null>(null);

  const leaveTo = (path: string, next: BookNoteDraft) => {
    // 맡긴 뒤에 이동한다. 맡기지 못하면 이동도 하지 않아야 쓰던 글이 남는다.
    keepBookNoteDraft(next);
    router.push(`/library/${myBookId}/note-templates/${path}`);
  };

  return (
    <>
      <SaveBookNoteForm
        myBookId={myBookId}
        note={note}
        materials={materials}
        draft={draft}
        onCreateTemplate={(next) => leaveTo("new", next)}
        onEditTemplate={(templateId, next) =>
          leaveTo(`${templateId}/edit`, next)
        }
        onDeleteTemplate={(template, { hasUnsavedText }) =>
          setDeleting({ template, hasUnsavedText })
        }
        onSaved={onClose}
        onCancel={onClose}
      />

      <DeleteBookNoteTemplateDialog
        template={deleting?.template ?? null}
        hasUnsavedText={deleting?.hasUnsavedText ?? false}
        onCancel={() => setDeleting(null)}
        onDeleted={() => setDeleting(null)}
      />
    </>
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
      compact
      icon={NotebookPenIcon}
      title="아직 독서 노트가 없어요"
      description={describeMaterials(materials)}
    >
      <Button variant="secondary" size="sm" onClick={onStart}>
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
