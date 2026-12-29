# 서재 상세 다시 읽기 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 서재 상세에서 독서 노트를 맨 위에, 독서 기록과 인용구를 쪽 순서 한 줄기로 보이게 한다.

**Architecture:** 새 widget `my-book-pages`가 기록과 인용구 조회를 합치고 추가·수정·삭제를 조합한다. 순서와 문구는 화면과 뗀 순수 함수로 둔다. 이 widget이 대신하는 `my-book-reading-logs`와 `my-book-quotes`, 그리고 쓰는 곳이 없어지는 "더 보기" 조회를 지운다.

**Tech Stack:** Next.js 16, React 19, TanStack Query 5, `@base-ui/react`, Tailwind 4, Vitest + Testing Library

**Spec:** `docs/superpowers/specs/2026-12-29-book-detail-reread-design.md` · 시안: `docs/drafts/book-detail-reread.html`

## Global Constraints

- 글의 무게: 인용구 17px/600/1.6, 메모 16px/400/1.6, 기록 한 줄과 쪽 번호 13px `text-muted-foreground`. 인용구와 메모는 `whitespace-pre-wrap wrap-break-word`이고 자르지 않는다.
- 문구는 그대로 쓴다: 구역 제목 `기록과 인용구`, 빈 상태 `아직 남긴 기록이 없어요` / `읽은 만큼 적어 두면 쪽 순서대로 모여요.`
- 색은 `DESIGN.md`의 클래스만 쓴다. HEX를 적지 않는다.
- 누르는 영역은 `Button`의 크기 규칙을 따른다(터치 44px).
- 레이어 규칙은 `docs/architecture.md`가 정한다. widget끼리 import하지 않고 `eslint.boundaries.mjs`를 고치지 않는다.
- 백엔드, 입력 폼, 홈, 검색 상세(`/search/[isbn]`)는 바꾸지 않는다.
- `docs/portfolio-review.md`는 커밋에 담지 않는다. `git add -A`를 쓰지 않는다. push하지 않는다.

## Review Focus

1. 인용구 조회가 실패하고 기록이 0개일 때: "아직 남긴 기록이 없어요"라고 하지 않는다. 인용구가 있는데 못 받은 것일 수 있다. (작업 3)
2. "다시 시도"를 누른 동안: 이미 보이던 글이 스켈레톤으로 바뀌지 않는다. TanStack Query는 데이터 없는 조회를 다시 부르면 `pending`으로 되돌린다. (작업 2)
3. 기록과 인용구의 `id`가 같을 때: 고른 글이 열린다. 두 `id`는 서로 다른 표의 번호라 겹친다. (작업 3)
4. `⋯` 메뉴에서 "수정"을 눌렀을 때: 메뉴가 닫히면서 수정 창까지 닫히지 않는다. (작업 3)
5. 처음 담은 책에서 노트를 쓰는 중에 기록이 생겨 구역 순서가 바뀔 때: 쓰던 글이 사라지지 않는다. (작업 4)

---

## 시작하기 전에

지금 작업 폴더에는 커밋하지 않은 변경이 많고, 지울 대상인 `src/widgets/my-book-quotes/`는 **한 번도 커밋된 적이 없다.** 지우면 되돌릴 수 없으므로 지금 변경을 먼저 커밋한다. 커밋은 사용자의 허락을 받은 뒤에 한다.

- [x] `git status --short`에 `docs/portfolio-review.md`만 남았는지 확인한다
- [x] `npm run check`가 통과하는지 확인한다

---

### Task 1: 쪽 순서와 문구

**Files:**
- Create: `src/widgets/my-book-pages/lib/to-book-page-entries.ts` · `describe-reading-log.ts` · `index.ts`
- Modify: `src/shared/lib/date.ts` (`DATE_FORMATS`에 한 줄)
- Test: `src/widgets/my-book-pages/lib/to-book-page-entries.test.ts` · `describe-reading-log.test.ts`

**Interfaces:**
- Consumes: `ReadingLogSummary`(`@/entities/reading-log`), `Quote`(`@/entities/quote`), `formatDate`(`@/shared/lib`)
- Produces:

```ts
export type BookPageEntry =
  | { kind: "log"; page: number; log: ReadingLogSummary }
  | { kind: "quote"; page: number; quote: Quote };

export const toBookPageEntries: (
  logs: readonly ReadingLogSummary[],
  quotes: readonly Quote[],
) => BookPageEntry[];

/** `12월 24일 목요일, 42쪽까지 1시간 10분`. 올해가 아니면 연도를 붙인다. */
export const describeReadingLog: (log: ReadingLogSummary, today: Date | null) => string;
/** 버튼 이름용. `12월 25일 42~96쪽 기록`. 올해가 아니면 연도를 붙인다. */
export const nameReadingLog: (log: ReadingLogSummary, today: Date | null) => string;
```

- [x] **Step 1: 실패하는 테스트를 쓴다**

```ts
// to-book-page-entries.test.ts
const log = (id: number, startPage: number, day: number) =>
  ({ id, startPage, date: new Date(2026, 0, day) }) as ReadingLogSummary;
const quote = (id: number, page: number) => ({ id, page }) as Quote;
const ids = (entries: BookPageEntry[]) =>
  entries.map((e) => (e.kind === "log" ? `기록${e.log.id}` : `인용${e.quote.id}`));

it("앞쪽부터 놓고, 쪽이 같으면 기록이 인용구보다 먼저다", () => {
  expect(ids(toBookPageEntries([log(2, 42, 2), log(1, 1, 1)], [quote(1, 42), quote(2, 20)])))
    .toEqual(["기록1", "인용2", "기록2", "인용1"]);
});

it("시작 쪽이 같은 기록은 먼저 읽은 날이 앞이고, 날도 같으면 먼저 적은 것이 앞이다", () => {
  expect(ids(toBookPageEntries([log(9, 1, 5), log(3, 1, 9), log(4, 1, 5)], [])))
    .toEqual(["기록4", "기록9", "기록3"]);
});

it("같은 쪽의 인용구는 먼저 적은 것이 앞이고, 받은 배열은 건드리지 않는다", () => {
  const quotes = [quote(8, 84), quote(5, 84)];
  expect(ids(toBookPageEntries([], quotes))).toEqual(["인용5", "인용8"]);
  expect(quotes.map((q) => q.id)).toEqual([8, 5]);
});
```

```ts
// describe-reading-log.test.ts
const LOG = {
  date: new Date(2026, 0, 3), startPage: 10, endPage: 30, durationLabel: "35분",
} as ReadingLogSummary;

it("올해 기록은 연도 없이 쓴다", () => {
  const today = new Date(2026, 11, 29);
  expect(describeReadingLog(LOG, today)).toBe("01월 03일 토요일, 30쪽까지 35분");
  expect(nameReadingLog(LOG, today)).toBe("01월 03일 10~30쪽 기록");
});

it("올해가 아닌 기록에는 연도를 붙인다", () => {
  const today = new Date(2027, 0, 1);
  expect(describeReadingLog(LOG, today)).toBe("2026년 01월 03일 토요일, 30쪽까지 35분");
  expect(nameReadingLog(LOG, today)).toBe("2026년 01월 03일 10~30쪽 기록");
});

it("오늘을 아직 모르면 연도를 붙이지 않는다", () => {
  expect(nameReadingLog(LOG, null)).toBe("01월 03일 10~30쪽 기록");
});
```

- [x] **Step 2: 실패를 확인한다** — `npx vitest run src/widgets/my-book-pages/lib`. Expected: FAIL, 모듈을 찾을 수 없음
- [x] **Step 3: 구현한다** — `DATE_FORMATS`에 `monthDayWeekday: "MM월 dd일 eeee"`를 더하고, 연도가 있는 쪽은 기존 `long`과 `medium`을 쓴다. 정렬은 새 배열에서 한다
- [x] **Step 4: 통과를 확인한다** — 같은 명령. Expected: 6 passed
- [x] **Step 5: 커밋** — `(widgets/my-book-pages): ✨ 기록과 인용구를 쪽 순서로 놓는 함수 추가`

---

### Task 2: 두 조회 합치기

**Files:**
- Create: `src/widgets/my-book-pages/hooks/useBookPages.ts` · `index.ts`
- Test: `src/widgets/my-book-pages/hooks/useBookPages.test.tsx`

**Interfaces:**
- Consumes: `toBookPageEntries`(작업 1), `useFetchReadingLogsInRange({ myBookId })`, `useFetchQuotes(myBookId)`. 앞의 훅은 노트의 "가져오기"와 queryKey가 같아 두 번 받지 않는다
- Produces:

```ts
export interface BookPages {
  entries: BookPageEntry[];
  /** 처음 불러오는 중. 하나라도 처음 받는 중이면 참이다. */
  isPending: boolean;
  /** 둘 다 받지 못했다. */
  isError: boolean;
  error: APIError | null;
  /** 한쪽만 받지 못했을 때 그 이름. */
  failedPart: "독서 기록" | "인용구" | null;
  isRetrying: boolean;
  /** 받지 못한 쪽만 다시 부른다. */
  retry: () => void;
}
export const useBookPages: (myBookId: number) => BookPages;
```

- [x] **Step 1: 실패하는 테스트를 쓴다** — `renderHookWithClient`를 쓰고, `vi.spyOn(apiClient, "get").mockImplementation((url) => …)`로 `/api/reading-log`와 `/api/quote`의 응답을 나눈다. 응답 모양은 `src/widgets/my-book-reading-logs/ui/my-book-reading-logs.test.tsx`의 `toItem`·`toPage`와 `my-book-quotes.test.tsx`의 `toQuote`를 옮겨 온다

| 테스트 이름 | 확인할 것 |
|---|---|
| 둘 다 받으면 쪽 순서로 합친다 | `entries` 순서, `failedPart`는 `null` |
| 하나라도 처음 받는 중이면 기다린다 | 인용구만 늦을 때 `isPending`이 `true` |
| 인용구만 실패하면 기록은 보인다 | `isError`는 `false`, `failedPart`는 `"인용구"`, 기록이 `entries`에 있음 |
| 다시 시도하는 동안에도 보이던 글이 남는다 | `retry()` 직후 `isPending`은 `false`, `isRetrying`은 `true`, 기록이 그대로 있음. 기록 조회는 다시 부르지 않음 |
| 둘 다 실패하면 오류다 | `isError`가 `true`, `error`가 있음. `retry()`를 부르면 두 조회를 모두 다시 부름 |

- [x] **Step 2: 실패를 확인한다** — `npx vitest run src/widgets/my-book-pages/hooks`. Expected: FAIL, 모듈을 찾을 수 없음
- [x] **Step 3: 구현한다** — "받지 못했다"는 `isError`가 아니라 `data === undefined`로 본다(받아 둔 글이 있으면 재조회가 실패해도 계속 보여 준다). 처음 불러오는 중인지는 다음으로 가른다

```ts
const isFirstLoad = (q: { isPending: boolean; errorUpdateCount: number }) =>
  q.isPending && q.errorUpdateCount === 0;
// 둘 다 실패한 뒤의 재시도는 보여 줄 글이 없으므로 스켈레톤으로 돌아간다.
const isPending =
  isFirstLoad(logs) || isFirstLoad(quotes) || (logs.isPending && quotes.isPending);
```

- [x] **Step 4: 통과를 확인한다** — 같은 명령. Expected: 5 passed
- [x] **Step 5: 커밋** — `(widgets/my-book-pages): ✨ 기록과 인용구를 함께 불러오는 훅 추가`

---

### Task 3: 목록 화면

**Files:**
- Create: `src/widgets/my-book-pages/ui/my-book-pages.tsx`(구역, 창) · `book-page-item.tsx`(한 줄과 메뉴) · `index.ts`, `src/widgets/my-book-pages/index.ts`
- Test: `src/widgets/my-book-pages/ui/my-book-pages.test.tsx`

**Interfaces:**
- Consumes: 작업 1·2, `SaveReadingLogForm`, `SaveQuoteForm`, `DeleteReadingLogDialog`, `DeleteQuoteDialog`, `useToday`(`@/shared/hooks`)
- Produces: `MyBookPages({ myBook }: { myBook: Pick<MyBookDetail, "id" | "currentPage" | "totalPage"> })`

- [x] **Step 1: 실패하는 테스트를 쓴다**

오늘을 `2026-03-15`로 고정한다(`src/views/home-view.test.tsx`의 `beforeEach`·`afterEach`를 옮긴다). 고정하지 않으면 2027년부터 버튼 이름에 연도가 붙어 테스트가 깨진다.

메뉴를 여는 도우미는 이렇게 둔다. 이름은 `기록이나 인용구 이름 + 메뉴`다.

```ts
const openMenu = async (name: string) => {
  fireEvent.click(await screen.findByRole("button", { name: `${name} 메뉴` }));
};
```

| 테스트 이름 | 확인할 것 |
|---|---|
| 기록과 인용구가 쪽 순서로 보이고 메모를 자르지 않는다 | 목록 항목의 글 순서. 메모 요소에 `line-clamp`가 없음 |
| 아무것도 없으면 기록 추가를 권한다 | 빈 상태 두 문장, "기록 추가" 버튼 **하나**, "인용구 추가" 버튼 하나. 기록 추가를 누르면 "독서 기록 추가" 창의 시작 쪽이 `120` |
| 인용구를 추가하면 창이 닫히고 목록에 나온다 | 기존 인용구 테스트를 옮김 |
| id가 같은 기록과 인용구 가운데 고른 것을 고친다 | 기록 1과 인용구 1이 있을 때 "42쪽 인용구"의 수정은 "인용구 수정" 창과 그 문장을, "01월 03일 10~30쪽 기록"의 수정은 "독서 기록 수정" 창과 그 메모를 연다. 메뉴가 닫힌 뒤에도 창이 남아 있음 |
| 확인을 거쳐 고른 기록을 지운다 | 확인 전에는 요청이 없고, 확인하면 `/api/reading-log/1`로 `DELETE` |
| 저장하는 동안에는 Escape로 닫히지 않는다 | 기존 기록 테스트를 옮김 |
| 인용구만 실패하면 알리고 기록을 보인다 | `alert`에 "인용구를 불러오지 못했어요. 지금은 기록만 보여요." 다시 시도하면 인용구가 나오고 알림이 사라짐 |
| 기록이 없고 인용구를 못 불러왔으면 비었다고 하지 않는다 | "아직 남긴 기록이 없어요"가 없고 `alert`는 "인용구를 불러오지 못했어요."로 끝남 |
| 둘 다 실패하면 다시 시도할 수 있다 | "기록과 인용구를 불러오지 못했어요"와 "다시 시도" |

- [x] **Step 2: 실패를 확인한다** — `npx vitest run src/widgets/my-book-pages/ui`. Expected: FAIL, 모듈을 찾을 수 없음
- [x] **Step 3: `book-page-item.tsx`를 구현한다** — `BookPageItem({ entry, today, onEdit, onDelete })`
  - 줄은 `<li>`, 목록은 `<ol>`이다. 열은 `grid-cols-[3rem_minmax(0,1fr)_auto] gap-x-3 sm:grid-cols-[3.25rem_minmax(0,1fr)_auto] sm:gap-x-4`이고 쪽 번호는 오른쪽 정렬과 `tabular-nums`다. `1234쪽`이 들어가는 폭이다
  - 인용구는 `<blockquote>`다
  - `⋯`는 `Button variant="ghost" size="icon"`(`EllipsisIcon`)이고 늘 보인다. 메뉴는 `Popover`에 "수정"과 "삭제" 버튼을 담는다. 열림 상태를 직접 갖고, 항목을 누르면 먼저 닫고 콜백을 부른다. `PopoverContent`에는 같은 이름의 `aria-label`을 준다. 삭제 글자는 `text-destructive-text`다
- [x] **Step 4: `my-book-pages.tsx`를 구현한다**
  - React key는 `` `${kind}-${id}` ``다
  - 제목 옆 버튼은 `variant="ghost" size="sm"`이고 보이는 글자는 "기록"·"인용구", `aria-label`은 "기록 추가"·"인용구 추가"다
  - 비었을 때는 `EmptyState compact` 안에 기본 `Button` "기록 추가"를 두고, 제목 옆에는 "인용구"만 남긴다. 비었다고 보는 조건은 `entries.length === 0 && failedPart === null`이다
  - 창을 닫을 때 고른 글은 비우지 않는다. 사라지는 동안 폼이 바뀌어 보인다. 폼의 `key`는 고른 글이 바뀌면 달라져야 한다
  - 재시도 중에는 "다시 시도"를 막고 "불러오는 중…"으로 바꾼다
- [x] **Step 5: 통과를 확인한다** — 같은 명령. Expected: 9 passed
- [x] **Step 6: 커밋** — `(widgets/my-book-pages): ✨ 기록과 인용구를 쪽 순서로 읽는 목록 추가`

---

### Task 4: 서재 상세에 연결하고 옛 widget 지우기

**Files:**
- Modify: `src/views/my-book-detail-view.tsx`, `src/widgets/my-book-note/ui/my-book-note.tsx`(주석), `src/views/reading-log-demo-view.tsx`(주석의 widget 이름), `DESIGN.md`, `docs/spec-reading-log-minutes.md`(widget 이름)
- Delete: `src/widgets/my-book-reading-logs/`, `src/widgets/my-book-quotes/`, `src/entities/quote/ui/`(`QuoteList`를 쓰는 곳이 없어진다. `entities/quote/index.ts`의 재노출도 뺀다)
- Test: `src/views/my-book-detail-view.test.tsx`

**Interfaces:**
- Consumes: `MyBookPages`(작업 3), `MyBookNote`, `useFetchBookNote`, `useFetchQuotes`, `useFetchReadingLogsInRange`

- [x] **Step 1: 실패하는 테스트를 쓴다** — 조회 응답을 URL로 나누는 방식과 오늘을 고정하는 방식은 `src/views/home-view.test.tsx`를, 서재 상세 응답(`MyBookDetailDTO`)은 `src/widgets/my-book-shelf-status/ui/my-book-shelf-status.test.tsx`를 따른다

| 테스트 이름 | 확인할 것 |
|---|---|
| 글이 하나라도 있으면 노트가 맨 위다 | `h2` 순서가 `독서 노트`, `기록과 인용구`로 시작. 기록만 있고 노트가 없는 경우와, 노트만 있고 기록이 없는 경우 모두 |
| 처음 담은 책은 기록 안내가 먼저다 | `h2` 순서가 `기록과 인용구`, `독서 노트`로 시작하고 "기록 추가" 버튼은 하나 |
| 노트를 쓰는 중에 순서가 바뀌어도 쓰던 글이 남는다 | 빈 책에서 "노트 쓰기"를 누르고 글을 적은 뒤, 기록 응답을 바꾸고 `client.invalidateQueries()`를 부른다. 순서가 바뀐 뒤에도 입력값이 그대로 |

- [x] **Step 2: 실패를 확인한다** — `npx vitest run src/views/my-book-detail-view.test.tsx`. Expected: FAIL, `기록과 인용구` 제목이 없음
- [x] **Step 3: 연결한다**
  - 책 머리에서 `AddReadingLogButton`을 빼고 스켈레톤의 버튼 자리(`h-10 w-28`)도 뺀다
  - 세 조회를 모두 받았고 셋 다 비었을 때만 순서를 바꾼다. 받는 중이거나 실패했으면 노트가 위다
  - `src/widgets/my-book-note/ui/my-book-note.tsx`에서 "이미 쓴 노트를 볼 때는 독서 기록을 전부 불러오지 않게 한다"는 주석을 지운다. 이제 상세를 열면 늘 전부 불러오므로 틀린 말이 된다. 컴포넌트는 그대로 둔다
  - 두 구역을 `key`가 있는 배열로 그려 순서만 바꾼다. 조건문으로 나눠 그리면 다시 만들어져 쓰던 글이 사라진다
- [x] **Step 4: 옛 widget과 `QuoteList`를 지운다** — `grep -rnE "my-book-reading-logs|my-book-quotes|\bQuoteList\b" src`의 결과가 없어야 한다. `selectQuoteList`는 다른 함수이므로 남긴다. `ReadingLogTimeline`도 홈과 데모가 쓰므로 남긴다
- [x] **Step 5: 문서를 고친다** — `DESIGN.md`의 "이 저장소의 규칙":
  - 인용구 17px/600/1.6, 기록 메모와 독서 노트 16px/1.6. 셋 다 자르지 않는다
  - 서재 상세의 로즈 버튼은 기록이 하나도 없을 때만 나온다
  - 글마다 붙는 수정·삭제는 `⋯` 하나로 묶고 늘 보이게 둔다
- [x] **Step 6: 확인한다** — `npm run check`. Expected: 구조·타입·린트·테스트 모두 통과
- [x] **Step 7: 커밋** — `(views/my-book-detail): 💄 서재 상세를 쌓인 글을 다시 읽는 배치로 변경`

---

### Task 5: 쓰지 않게 된 "더 보기" 조회 지우기

**Files:**
- Delete: `src/entities/reading-log/hooks/useFetchReadingLogPages.ts` · 그 테스트, `src/entities/reading-log/lib/select-reading-log-pages.ts`
- Modify: `entities/reading-log`의 `hooks/index.ts` · `lib/index.ts` · `model/reading-log.model.ts`(`ReadingLogPages`) · `api/reading-log.dto.ts`(`ReadingLogPagesParamsDTO`) · `api/query-key.ts`(`infiniteList`), 그리고 `infiniteList`를 갱신하던 `features/save-reading-log/lib/invalidate-reading-log-caches.ts` · `features/delete-reading-log/hooks/useDeleteReadingLog.ts` · `features/delete-my-book/hooks/useDeleteMyBook.ts`와 두 테스트(`save-reading-log.test.tsx`, `useDeleteReadingLog.test.tsx`)

- [ ] **Step 1: 새 목록의 키를 테스트로 지킨다** — 두 테스트의 `infiniteList({ myBookId: 7 }).queryKey`를 `list({ myBookId: 7 })._ctx.all.queryKey`로 바꾼다. 실행하면 지우기 전에도 통과해야 한다(`list._def`를 갱신하면 그 아래 `all`도 갱신된다): `npx vitest run src/features/save-reading-log src/features/delete-reading-log`
- [ ] **Step 2: 지운다** — `grep -rn "infiniteList\|ReadingLogPages\|selectReadingLogPages" src`의 결과가 없어야 한다
- [ ] **Step 3: 확인한다** — `npm run check`를 통과한 다음 `npm run build`. 둘을 동시에 돌리지 않는다
- [ ] **Step 4: 커밋** — `(entities/reading-log): 🔥 쓰지 않는 이어 불러오기 조회 제거`

---

### Task 6: 화면 확인

화면 서버(4000)와 백엔드(3000)는 사용자가 띄운 것이라 끄지 않는다. 브라우저에서 `POST`·`PUT`·`PATCH`·`DELETE`를 막고, 조회 응답만 가짜로 바꿔 확인한다. 실제 기록을 바꾸지 않는다.

- [ ] 1280px와 375px에서 시안의 상태 여섯 가지(새 배치, 긴 노트, 인용구만, 처음 담은 책, 인용구 실패, 두 번 읽은 책)를 시안과 견준다
- [ ] 375px에서 `main`이 가로로 넘치지 않고, `⋯`와 추가 버튼이 터치 기준 44px인지 잰다
- [ ] 처음 담은 책을 열 때 노트와 기록 구역의 자리가 바뀌는 것이 눈에 띄는지 본다. 세 조회를 모두 받은 뒤에 순서를 정하므로 한 번 바뀔 수 있다. 눈에 띄면 보고하고 고칠지 묻는다
- [ ] `.dark`를 붙여 회색 글자와 메뉴가 읽히는지 본다
- [ ] 키보드만으로 `⋯` → 수정 → ESC를 해 보고, 포커스가 화면 처음으로 튀지 않는지 본다
- [ ] 뷰포트와 다크 표시를 되돌리고 새로고침한다
- [ ] 확인하지 못한 것(실제 저장·삭제)을 보고에 적는다
