"use client";

import { PlusIcon, TagIcon, XIcon } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import {
  MyBookTagList,
  selectMyBookTagList,
  type MyBookTag,
  type MyBookTagDTO,
} from "@/entities/my-book-tag";
import { Button, EmptyState, Label, Separator, Switch } from "@/shared/ui";

/**
 * `entities/my-book-tag`의 UI를 눈으로 확인하는 쇼케이스 화면.
 *
 * 더미 데이터는 BE가 실제로 내려주는 DTO 모양으로 만들고, 화면에는 실제
 * 매퍼(`selectMyBookTagList`)를 거쳐 넘긴다 — `reading-goal-demo-view`와 같은 이유다.
 */

const MY_BOOK_ID = 1;

function tagDTO(id: number, tagId: number, value: string): MyBookTagDTO {
  return {
    id,
    myBookId: MY_BOOK_ID,
    tag: { id: tagId, value },
    createdAt: `2026-09-${String(id).padStart(2, "0")}T09:00:00`,
  };
}

/** `GET /api/my-book-tag?myBookId=1`. BE가 붙인 순서(`createdAt` 오름차순)로 내려준다. */
const DUMMY_DATA: MyBookTagDTO[] = [
  tagDTO(1, 12, "자기계발"),
  tagDTO(2, 3, "심리학"),
  tagDTO(3, 40, "인간관계"),
  tagDTO(4, 7, "재독"),
];

/** 태그 값은 최대 30자(`CreateMyBookTagDto`의 `MaxLength(30)`)라 줄바꿈을 확인한다. */
const LONG_DUMMY_DATA: MyBookTagDTO[] = [
  tagDTO(1, 12, "자기계발"),
  tagDTO(2, 51, "올해가가기전에꼭다시읽고싶은책목록에넣어둘것"),
  tagDTO(3, 3, "심리학"),
  tagDTO(4, 52, "아들러"),
  tagDTO(5, 53, "철학"),
  tagDTO(6, 54, "대화체"),
  tagDTO(7, 55, "밑줄많이그은책"),
  tagDTO(8, 7, "재독"),
];

const TAGS = selectMyBookTagList(DUMMY_DATA);
const LONG_TAGS = selectMyBookTagList(LONG_DUMMY_DATA);

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-xl leading-[1.3] font-bold tracking-[-0.01em] text-title md:text-2xl">
          {title}
        </h2>
        <p className="text-sm leading-normal text-muted-foreground">
          {description}
        </p>
      </div>
      {children}
    </section>
  );
}

/** `activity-calendar-demo-view`와 같은 이유(앱에 아직 테마 토글이 없다)로 로컬로 둔다. */
function useDarkThemePreview(enabled: boolean) {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", enabled);

    return () => root.classList.remove("dark");
  }, [enabled]);
}

/**
 * 제거 버튼 자리만 보여주는 더미 슬롯. `features/manage-my-book-tag`가 생기면
 * 그 버튼이 이 자리를 대신 채운다. 제거는 연결(`id`)만 지우고 태그 자체는 BE가
 * 재사용하려고 남긴다 — 그래서 로그에 두 값을 함께 찍는다.
 */
function renderDummyRemove(tag: MyBookTag, onRemove: (tag: MyBookTag) => void) {
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label={`${tag.value} 태그 제거`}
      className="-my-2 text-muted-foreground"
      onClick={() => onRemove(tag)}
    >
      <XIcon />
    </Button>
  );
}

export function MyBookTagDemoView() {
  const [dark, setDark] = useState(false);
  const [editableTags, setEditableTags] = useState<MyBookTag[]>(TAGS);
  const [actionLog, setActionLog] = useState<string | null>(null);
  useDarkThemePreview(dark);

  const handleRemove = (tag: MyBookTag) => {
    setEditableTags((previous) => previous.filter(({ id }) => id !== tag.id));
    setActionLog(
      `DELETE /api/my-book-tag/${tag.id} — 연결만 제거, tagId=${tag.tagId}는 유지`,
    );
  };

  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-10 px-4 py-10 md:px-6">
      <header className="flex flex-col gap-4">
        <h1 className="text-[1.75rem] leading-tight font-bold tracking-[-0.01em] text-title md:text-[2rem]">
          MyBookTag UI
        </h1>
        <p className="text-base leading-[1.6] text-foreground">
          서재 항목 하나에 붙은 태그를 보여주는{" "}
          <code className="font-mono text-sm">MyBookTagList</code>를 더미
          데이터로 확인합니다. 배지(칩) 없이 아이콘과 텍스트로만 표시합니다.
        </p>
        <div className="flex items-center gap-2">
          <Switch id="dark-toggle" checked={dark} onCheckedChange={setDark} />
          <Label htmlFor="dark-toggle">다크 테마로 보기</Label>
        </div>
      </header>

      <Separator />

      <Section
        title="1. 태그 목록 (읽기 전용)"
        description="GET /api/my-book-tag?myBookId=1. 붙인 순서 그대로 나열합니다. 도서 상세의 제목 아래 메타 줄 같은 자리를 가정했습니다."
      >
        <div className="max-w-xl">
          <MyBookTagList tags={TAGS} />
        </div>
      </Section>

      <Section
        title="2. 제거 슬롯"
        description="renderActions에 dummy 제거 버튼을 꽂았습니다. 누르면 로컬 상태에서만 빠집니다(API 호출 없음)."
      >
        <div className="flex max-w-xl flex-col gap-3">
          {editableTags.length > 0 ? (
            <MyBookTagList
              tags={editableTags}
              renderActions={(tag) => renderDummyRemove(tag, handleRemove)}
            />
          ) : (
            <p className="text-sm leading-normal text-muted-foreground">
              태그를 모두 제거했어요.
            </p>
          )}
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setEditableTags(TAGS);
                setActionLog(null);
              }}
            >
              되돌리기
            </Button>
          </div>
          <p className="font-mono text-sm text-muted-foreground">
            {actionLog ?? "× 버튼을 눌러보세요."}
          </p>
        </div>
      </Section>

      <Section
        title="3. 많은 태그 · 긴 태그"
        description="태그 값은 최대 30자입니다. 좁은 폭에서 줄바꿈되고, 띄어쓰기 없는 긴 값도 영역을 넘치지 않아야 합니다."
      >
        <div className="max-w-xs rounded-xl border border-border p-4">
          <MyBookTagList tags={LONG_TAGS} />
        </div>
      </Section>

      <Section
        title="빈 상태"
        description="태그가 없을 때는 MyBookTagList가 아니라 호출부(view)가 EmptyState를 그립니다 — 다른 entity 목록과 같은 자리 분담입니다."
      >
        <div className="max-w-xl min-h-64">
          <EmptyState
            icon={TagIcon}
            title="아직 태그가 없어요"
            description="이 책을 나중에 찾기 쉽게 태그를 붙여보세요."
          >
            <Button variant="ghost" size="sm">
              <PlusIcon />
              태그 추가
            </Button>
          </EmptyState>
        </div>
      </Section>
    </div>
  );
}
