"use client";

import { NotebookPenIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";

import {
  toCustomBookNoteTemplateId,
  useFetchCustomBookNoteTemplates,
  type CustomBookNoteTemplate,
} from "@/entities/book-note";
import { useFetchMyBookDetail } from "@/entities/my-book";
import {
  findUnsavedSectionKeys,
  readBookNoteDraft,
  selectBookNoteDraftTemplate,
} from "@/features/save-book-note";
import { SaveBookNoteTemplateForm } from "@/features/save-book-note-template";
import { cn } from "@/shared/lib";
import { buttonVariants, EmptyState, QueryState, Skeleton } from "@/shared/ui";
import { LibraryBreadcrumb } from "@/widgets/library-breadcrumb";

const toMyBookPath = (myBookId: number) => `/library/${myBookId}`;

/**
 * 내 기록법 만들기. 노트를 쓰다가 들어온다. 쓰던 노트는 떠나온 쪽이 맡겨 뒀으므로
 * (`keepBookNoteDraft`) 여기서는 고른 기록법만 바꿔 돌려보낸다.
 */
export function CreateBookNoteTemplateView({ myBookId }: { myBookId: number }) {
  const router = useRouter();
  const goBack = () => router.replace(toMyBookPath(myBookId));

  return (
    <TemplatePage myBookId={myBookId} title="내 기록법 만들기">
      <SaveBookNoteTemplateForm
        onSaved={({ id }) => {
          selectBookNoteDraftTemplate(myBookId, toCustomBookNoteTemplateId(id));
          goBack();
        }}
        onCancel={goBack}
      />
    </TemplatePage>
  );
}

interface EditBookNoteTemplateViewProps {
  myBookId: number;
  templateId: number;
}

/** 내 기록법 수정. */
export function EditBookNoteTemplateView({
  myBookId,
  templateId,
}: EditBookNoteTemplateViewProps) {
  // 서버는 보내지 않은 칸을 기록법에서 뺀다. 오래된 내용으로 저장하면 다른 곳에서 더한 칸이
  // 빠지므로, 가지고 있는 목록이 있어도 새로 받은 뒤에 연다.
  const { data, error, isError, isPending, isFetchedAfterMount, refetch } =
    useFetchCustomBookNoteTemplates({ refetchOnMount: "always" });
  const template = data?.find(({ id }) => id === templateId);

  return (
    <TemplatePage
      myBookId={myBookId}
      title="기록법 수정"
      description="이 기록법으로 쓴 다른 노트에도 바로 반영돼요."
    >
      <QueryState
        // 실패한 뒤 다시 시도하면 `isFetchedAfterMount`는 이미 참이라 `isPending`도 본다.
        isPending={isPending || !isFetchedAfterMount}
        isError={isError}
        error={error}
        onRetry={refetch}
        errorTitle="기록법을 불러오지 못했어요"
        skeleton={<TemplateFormSkeleton />}
      >
        {template ? (
          <EditTemplateForm myBookId={myBookId} template={template} />
        ) : (
          <EmptyState
            icon={NotebookPenIcon}
            title="이미 지운 기록법이에요"
            description="이 기록법으로 쓴 노트는 그대로 남아 있어요."
          >
            <Link
              href={toMyBookPath(myBookId)}
              className={cn(
                buttonVariants({ variant: "secondary", size: "sm" }),
              )}
            >
              책으로 돌아가기
            </Link>
          </EmptyState>
        )}
      </QueryState>
    </TemplatePage>
  );
}

/** 목록을 받은 뒤에만 그린다. 서버에서도 그려지는 바깥에서는 맡아 둔 노트를 읽을 수 없다. */
function EditTemplateForm({
  myBookId,
  template: latestTemplate,
}: {
  myBookId: number;
  template: CustomBookNoteTemplate;
}) {
  const router = useRouter();
  const goBack = () => router.replace(toMyBookPath(myBookId));

  // 고치는 동안 목록을 다시 받아도 폼을 열 때의 기록법과 비교한다.
  const [template] = useState(latestTemplate);
  const [unsavedKeys] = useState(() => {
    const draft = readBookNoteDraft(myBookId);
    return draft
      ? findUnsavedSectionKeys(template, draft.openedNote, draft.input.contents)
      : [];
  });

  return (
    <SaveBookNoteTemplateForm
      template={template}
      unsavedKeys={unsavedKeys}
      onSaved={goBack}
      onCancel={goBack}
    />
  );
}

function TemplatePage({
  myBookId,
  title,
  description,
  children,
}: {
  myBookId: number;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  // 위치를 알리는 데만 쓴다. 받지 못해도 기록법은 만들 수 있다.
  const { data: myBook } = useFetchMyBookDetail(myBookId);

  return (
    <div className="mx-auto flex w-full max-w-280 flex-col gap-8 px-4 py-6 md:px-12 md:py-10">
      <div className="flex flex-col gap-4">
        <LibraryBreadcrumb
          items={[
            {
              label: myBook?.book.title ?? "책 상세",
              href: toMyBookPath(myBookId),
            },
            { label: title },
          ]}
        />
        <div className="flex flex-col gap-2">
          <h1 className="text-[1.75rem] leading-tight font-bold tracking-[-0.02em] text-title md:text-[2rem]">
            {title}
          </h1>
          {description ? (
            <p className="text-sm leading-normal text-foreground-variant">
              {description}
            </p>
          ) : null}
        </div>
      </div>
      <div className="max-w-120">{children}</div>
    </div>
  );
}

function TemplateFormSkeleton() {
  return (
    <div
      aria-busy
      aria-label="기록법을 불러오는 중"
      className="flex flex-col gap-7"
    >
      <Skeleton className="h-16 w-full" />
      <Skeleton className="h-21 w-full" />
      <Skeleton className="h-21 w-full" />
    </div>
  );
}
