"use client";

import { SearchIcon, XIcon } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { cn } from "@/shared/lib";
import { FormInput, Label, Switch } from "@/shared/ui";

/**
 * 데모 화면들이 같이 쓰는 스토리북 틀.
 *
 * 디자인 시안(책습관 · 독서 노트의 "8 · 컴포넌트 스토리북")과 같은 구성이다:
 * 왼쪽 목록에서 고르면 오른쪽에 문서가 나온다. 문서는 두 종류다.
 *
 * - **컴포넌트 문서**(`ComponentDoc`): 상태 · 접근성 · Props · 사용하는 화면
 * - **조합 예시 페이지**(`RecipePage`): 예시마다 동작하는 화면 + 쓴 것 + 설명 + 코드
 *
 * 틀만 가져오고 색·글꼴은 이 저장소의 DESIGN.md를 따른다. 내용(문서·예시)은
 * 각 데모 뷰(`input-demo-view`, `select-demo-view`)가 `pages`로 넘긴다.
 */

export interface PropRow {
  name: string;
  type: string;
  /** 기본값. 반드시 넘겨야 하면 "필수", 없으면 "—" */
  defaultValue: string;
  description: string;
}

export interface ComponentDoc {
  id: string;
  group: string;
  name: string;
  /** 소스 경로 (shared/ui 기준) */
  path: string;
  summary: string;
  Stories: () => ReactNode;
  a11y: string[];
  props: PropRow[];
  /** Props 표 아래에 붙는 보충 설명 */
  propsNote?: string;
  screens: string[];
}

/** 상태 하나를 보여주는 칸. 이름과 (있다면) 폼이 들고 있는 값을 함께 적는다. */
export function Story({
  name,
  value,
  children,
}: {
  name: string;
  /** 폼이 실제로 들고 있는 값. 화면에 보이는 글자와 다를 수 있어 따로 보여준다 */
  value?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs leading-[1.4] font-medium text-muted-foreground">
        {name}
      </p>
      {children}
      {value !== undefined && (
        <p className="font-mono text-xs leading-[1.4] text-muted-foreground">
          값: {value}
        </p>
      )}
    </div>
  );
}

export interface Recipe {
  title: string;
  /** 조합에 쓴 것 (예: "Label + Input + FieldError") */
  uses: string;
  description: string;
  /** 기존 세 층으로는 안 돼서 예시 안에 새로 만든 조합 */
  standalone?: boolean;
  Example: () => ReactNode;
  code: string;
}

export interface RecipePage {
  id: string;
  group: string;
  name: string;
  summary: string;
  recipes: Recipe[];
}

/** 왼쪽 목록에 올라가는 것: 컴포넌트 문서와 조합 예시 페이지 */
export type DemoPage = ComponentDoc | RecipePage;

/** `activity-calendar-demo-view`와 같은 이유(앱에 아직 테마 토글이 없다)로 로컬로 둔다. */
function useDarkThemePreview(enabled: boolean) {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", enabled);

    return () => root.classList.remove("dark");
  }, [enabled]);
}

function DocSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-xl leading-[1.3] font-bold tracking-[-0.01em] text-title md:text-2xl">
        {title}
      </h2>
      {children}
    </section>
  );
}

function PropsTable({ rows }: { rows: PropRow[] }) {
  return (
    // 좁은 화면에서는 표만 가로로 스크롤한다 (페이지 전체가 밀리지 않게)
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] border-collapse text-left text-sm leading-normal">
        <thead>
          <tr className="border-b border-border">
            {["이름", "타입", "기본값", "설명"].map((heading) => (
              <th
                key={heading}
                scope="col"
                className="py-2 pr-4 text-xs leading-[1.4] font-medium text-muted-foreground"
              >
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((row) => (
            <tr key={row.name}>
              <th
                scope="row"
                className="py-3 pr-4 align-top font-mono font-medium text-title"
              >
                {row.name}
              </th>
              <td className="py-3 pr-4 align-top font-mono text-foreground">
                {row.type}
              </td>
              <td className="py-3 pr-4 align-top text-muted-foreground">
                {row.defaultValue}
              </td>
              <td className="py-3 align-top text-foreground">
                {row.description}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ComponentList({
  pages,
  selectedId,
  onSelect,
}: {
  pages: DemoPage[];
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  const [query, setQuery] = useState("");

  const keyword = query.trim().toLowerCase();
  const visible = pages.filter(
    (doc) =>
      !keyword ||
      doc.name.toLowerCase().includes(keyword) ||
      doc.group.toLowerCase().includes(keyword),
  );
  const groups = [...new Set(visible.map((doc) => doc.group))];

  return (
    <nav aria-label="컴포넌트 목록" className="flex flex-col gap-4">
      {query ? (
        <FormInput
          id="demo-component-search"
          aria-label="컴포넌트 찾기"
          placeholder="컴포넌트 찾기"
          icon={XIcon}
          iconPosition="right"
          onIconClick={() => setQuery("")}
          iconLabel="검색어 지우기"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      ) : (
        <FormInput
          id="demo-component-search"
          aria-label="컴포넌트 찾기"
          placeholder="컴포넌트 찾기"
          icon={SearchIcon}
          iconPosition="right"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      )}

      {groups.length === 0 && (
        <p className="text-sm leading-normal text-muted-foreground">
          찾는 컴포넌트가 없어요.
        </p>
      )}

      {groups.map((group) => (
        <div key={group} className="flex flex-col gap-1">
          <p className="px-3 text-xs leading-[1.4] font-medium text-muted-foreground">
            {group}
          </p>
          <ul className="flex flex-col">
            {visible
              .filter((doc) => doc.group === group)
              .map((doc) => {
                const selected = doc.id === selectedId;

                return (
                  <li key={doc.id}>
                    <button
                      type="button"
                      aria-current={selected ? "page" : undefined}
                      onClick={() => onSelect(doc.id)}
                      className={cn(
                        "flex min-h-11 w-full items-center rounded-lg px-3 text-left text-base transition-colors outline-none",
                        "hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring",
                        selected
                          ? "bg-accent font-medium text-title"
                          : "text-foreground",
                      )}
                    >
                      {doc.name}
                    </button>
                  </li>
                );
              })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function ComponentPage({ doc }: { doc: ComponentDoc }) {
  const { Stories } = doc;

  return (
    <article className="flex min-w-0 flex-1 flex-col gap-10">
      <header className="flex flex-col gap-2">
        <p className="font-mono text-xs leading-[1.4] font-medium text-muted-foreground">
          {doc.path} / {doc.group}
        </p>
        <h1 className="text-[1.75rem] leading-tight font-bold tracking-[-0.01em] text-title md:text-[2rem]">
          {doc.name}
        </h1>
        <p className="text-base leading-[1.6] text-foreground">{doc.summary}</p>
      </header>

      <DocSection title="상태">
        <div className="grid gap-6 md:grid-cols-2">
          <Stories />
        </div>
      </DocSection>

      <DocSection title="접근성">
        <ul className="flex list-disc flex-col gap-2 pl-5 text-base leading-[1.6] text-foreground">
          {doc.a11y.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </DocSection>

      {doc.props.length > 0 && (
        <DocSection title="Props">
          <PropsTable rows={doc.props} />
          {doc.propsNote && (
            <p className="text-sm leading-normal text-muted-foreground">
              {doc.propsNote}
            </p>
          )}
        </DocSection>
      )}

      <DocSection title="사용하는 화면">
        {doc.screens.length > 0 ? (
          <ul className="flex flex-wrap gap-x-4 gap-y-1 text-base leading-[1.6] text-foreground">
            {doc.screens.map((screen) => (
              <li key={screen}>{screen}</li>
            ))}
          </ul>
        ) : (
          <p className="text-base leading-[1.6] text-muted-foreground">
            아직 쓰는 화면이 없어요.
          </p>
        )}
      </DocSection>
    </article>
  );
}

function RecipePageView({ page }: { page: RecipePage }) {
  return (
    <article className="flex min-w-0 flex-1 flex-col gap-10">
      <header className="flex flex-col gap-2">
        <p className="font-mono text-xs leading-[1.4] font-medium text-muted-foreground">
          {page.group}
        </p>
        <h1 className="text-[1.75rem] leading-tight font-bold tracking-[-0.01em] text-title md:text-[2rem]">
          {/* "Input으로 조합하기"처럼 읽히게 한다. 패턴 페이지는 이름이 곧 제목이다 */}
          {page.group === "조합 예시" ? `${page.name} 조합하기` : page.name}
        </h1>
        <p className="text-base leading-[1.6] text-foreground">
          {page.summary}
        </p>
      </header>

      {page.recipes.map(
        ({ title, uses, description, standalone, Example, code }) => (
          <section key={title} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <h2 className="text-xl leading-[1.3] font-bold tracking-[-0.01em] text-title md:text-2xl">
                {title}
              </h2>
              <p className="font-mono text-xs leading-[1.4] font-medium text-muted-foreground">
                {standalone && "새로 만든 조합 · "}
                {uses}
              </p>
              <p className="text-sm leading-normal text-muted-foreground">
                {description}
              </p>
            </div>
            <div className="max-w-md">
              <Example />
            </div>
            {/* 코드는 길어도 줄바꿈하지 않고 블록 안에서 가로로 스크롤한다 */}
            <pre className="overflow-x-auto rounded-lg bg-muted p-4 font-mono text-sm leading-normal text-foreground">
              <code>{code}</code>
            </pre>
          </section>
        ),
      )}
    </article>
  );
}

export function StorybookView({ pages }: { pages: DemoPage[] }) {
  const [dark, setDark] = useState(false);
  const [selectedId, setSelectedId] = useState(pages[0].id);
  useDarkThemePreview(dark);

  const page = pages.find((item) => item.id === selectedId) ?? pages[0];

  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-10 px-4 py-10 md:flex-row md:px-6">
      <aside className="flex flex-col gap-6 md:sticky md:top-10 md:w-56 md:shrink-0 md:self-start">
        <ComponentList
          pages={pages}
          selectedId={page.id}
          onSelect={setSelectedId}
        />
        <div className="flex items-center gap-2 px-3">
          <Switch id="dark-toggle" checked={dark} onCheckedChange={setDark} />
          <Label htmlFor="dark-toggle">다크 테마로 보기</Label>
        </div>
      </aside>

      {/* key로 페이지를 바꿀 때마다 예시의 로컬 상태를 초기화한다 */}
      {"recipes" in page ? (
        <RecipePageView key={page.id} page={page} />
      ) : (
        <ComponentPage key={page.id} doc={page} />
      )}
    </div>
  );
}
