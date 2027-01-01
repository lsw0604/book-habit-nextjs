"use client";

import { NotebookPenIcon, PencilIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";

import {
  BookNoteContent,
  useFetchBookNote,
  toCustomBookNoteTemplateId,
  type BookNote,
  type BookNoteTemplateId,
  type CustomBookNoteTemplate,
} from "@/entities/book-note";
import { DeleteBookNoteDialog } from "@/features/delete-book-note";
import { DeleteBookNoteTemplateDialog } from "@/features/delete-book-note-template";
import { SaveBookNoteForm } from "@/features/save-book-note";
import { SaveBookNoteTemplateForm } from "@/features/save-book-note-template";
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  EmptyState,
  QueryState,
  Section,
  Skeleton,
} from "@/shared/ui";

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
            onClose={() => setIsEditing(false)}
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

interface TemplateEditorState {
  isOpen: boolean;
  /** 열 때마다 1씩 는다. 창이 사라지기 전에 다시 열어도 앞의 입력이 남지 않게 한다. */
  openCount: number;
  /** 있으면 수정, 없으면 만들기. */
  template?: CustomBookNoteTemplate;
  unsavedKeys?: string[];
  select?: (id: BookNoteTemplateId) => void;
}

/** 노트 폼과 기록법 창. 창의 submit이 노트 폼까지 올라가지 않게 형제로 둔다. */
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
  const [editor, setEditor] = useState<TemplateEditorState>({
    isOpen: false,
    openCount: 0,
  });
  const [deleting, setDeleting] = useState<{
    template: CustomBookNoteTemplate;
    hasUnsavedText: boolean;
  } | null>(null);

  const openEditor = (
    state: Pick<TemplateEditorState, "template" | "unsavedKeys" | "select">,
  ) =>
    setEditor(({ openCount }) => ({
      ...state,
      isOpen: true,
      openCount: openCount + 1,
    }));
  const closeEditor = () => setEditor((prev) => ({ ...prev, isOpen: false }));

  return (
    <>
      <SaveBookNoteForm
        myBookId={myBookId}
        note={note}
        materials={materials}
        onCreateTemplate={({ select }) => openEditor({ select })}
        onEditTemplate={(template, { unsavedKeys }) =>
          openEditor({ template, unsavedKeys })
        }
        onDeleteTemplate={(template, { hasUnsavedText }) =>
          setDeleting({ template, hasUnsavedText })
        }
        onSaved={onClose}
        onCancel={onClose}
      />

      <Dialog
        open={editor.isOpen}
        onOpenChange={(open) => {
          if (!open) closeEditor();
        }}
        disablePointerDismissal
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editor.template ? "기록법 수정" : "내 기록법 만들기"}
            </DialogTitle>
            {editor.template ? (
              <DialogDescription>
                이 기록법으로 쓴 다른 노트에도 바로 반영돼요.
              </DialogDescription>
            ) : null}
          </DialogHeader>
          <SaveBookNoteTemplateForm
            key={editor.openCount}
            template={editor.template}
            unsavedKeys={editor.unsavedKeys}
            onSaved={({ id }) => {
              editor.select?.(toCustomBookNoteTemplateId(id));
              closeEditor();
            }}
            onCancel={closeEditor}
          />
        </DialogContent>
      </Dialog>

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
