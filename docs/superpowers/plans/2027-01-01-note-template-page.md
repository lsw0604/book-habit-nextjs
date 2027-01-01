# 내 기록법 페이지 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 내 기록법을 창이 아니라 책 아래의 페이지에서 만들고 고치며, 다녀와도 쓰던 노트가 그대로 있게 한다.

**Architecture:** 노트 폼을 떠날 때 입력값을 `sessionStorage`에 보관하고, 돌아온 `widgets/my-book-note`가 꺼내 폼을 연다. 페이지는 `views`가 기록법 폼과 보관 함수(`features/save-book-note`)를 조합한다. 두 feature는 서로 모르고, 이동은 `widgets`와 `views`만 한다.

**Tech Stack:** Next.js 16 App Router, React 19, react-hook-form 7, TanStack Query 5, Vitest + Testing Library

**Spec:** `docs/superpowers/specs/2027-01-01-note-template-page-design.md`

## Global Constraints

- 주소: `/library/{id}/note-templates/new` · `/library/{id}/note-templates/{templateId}/edit`
- 제목과 버튼 문구는 그대로다: `내 기록법 만들기` / `만들기`, `기록법 수정` / `저장`, `취소`. 수정 화면의 설명은 `이 기록법으로 쓴 다른 노트에도 바로 반영돼요.`
- 수정의 400 문구만 바꾼다: `다른 곳에서 먼저 고쳤을 수 있어요. 새로고침한 뒤 다시 고쳐주세요.`
- `features`와 `entities`에서 `next/*`를 새로 쓰지 않는다. `eslint.boundaries.mjs`는 고치지 않는다.
- 보관을 마친 뒤에 이동한다. 순서를 바꾸면 보관에 실패했을 때 쓰던 글을 잃는다.
- 백엔드, 요청 변환, 기록법 삭제 창은 바꾸지 않는다.
- 최신 `main`에서 `feature/note-template-page` 브랜치를 만든다. `docs/portfolio-review.md`는 커밋에 담지 않고 `git add -A`를 쓰지 않는다. push하지 않는다.
- 커밋 메시지는 아래 제목에 이유를 적은 본문을 붙인다. 작업마다 `npm run check`가 통과해야 한다.

## Review Focus

1. **저장이 끝나기 전에 다른 화면으로 나갔을 때:** 응답이 늦게 와도 서재 상세로 끌려오지 않는다. 창은 저장 중에 닫히지 않아 없던 문제다. (작업 2)
2. **다녀온 사이 다른 기기에서 노트를 고쳤을 때:** 내가 고치지 않은 칸은 보내지 않는다. 떠날 때가 아니라 폼을 열 때의 노트와 비교한다. (작업 3)
3. **되살린 노트를 취소하고 다시 "수정"을 눌렀을 때:** 보관했던 글이 아니라 저장된 노트로 연다. (작업 3)
4. **다른 책의 노트를 보관해 둔 채 이 책을 열었을 때:** 폼이 저절로 열리지 않고, 다른 책의 보관도 지워지지 않는다. (작업 1, 3)
5. **기록법 주소를 직접 열거나 새로고침했을 때:** 보관한 노트가 없어도 만들어지고, 지운 기록법의 수정 주소는 안내가 나온다. (작업 2)

## 파일

| 파일 | 할 일 |
|---|---|
| `src/features/save-book-note/lib/book-note-draft.ts` (새 파일) | 보관하고 꺼내는 유일한 곳 |
| `src/features/save-book-note/lib/find-unsaved-section-keys.ts` (새 파일) | 노트 폼 안의 `findUnsavedKeys`를 순수 함수로 옮긴 것. 노트 폼과 수정 페이지가 쓴다 |
| `src/views/book-note-template-view.tsx` (새 파일) | 만들기, 수정 화면 |
| `src/widgets/library-breadcrumb/` (새 슬라이스) | `my-book-detail-view.tsx`에 있던 경로 표시. view끼리는 서로 참조할 수 없다 |
| `src/app/(main)/library/[id]/note-templates/…/page.tsx` (새 파일 둘) | 라우트 |
| `src/features/save-book-note-template/ui/save-book-note-template-form.tsx` | 창 부품을 뺀다 |
| `src/widgets/my-book-note/ui/my-book-note.tsx` | 기록법 창을 빼고 보관과 이동을 맡는다 |

---

### Task 1: 쓰던 노트 보관하기

**Files:**
- Create: `src/features/save-book-note/lib/book-note-draft.ts` · `lib/find-unsaved-section-keys.ts` · `model/book-note-draft.model.ts`
- Modify: `lib/index.ts` · `model/index.ts` · `ui/save-book-note-form.tsx` · `src/app/_providers/auth-provider/use-auth-provider.ts`
- Test: `lib/book-note-draft.test.tsx`(`sessionStorage`가 필요해 jsdom) · `lib/find-unsaved-section-keys.test.ts` · `src/app/_providers/auth-provider/use-auth-provider.test.tsx`

**Interfaces:**
- Produces(모두 `@/features/save-book-note`에서 나간다):

```ts
export interface BookNoteDraft {
  myBookId: number;
  /** 폼을 열 때의 노트. 저장할 때 이 노트와 비교한다. */
  openedNote: BookNote | null;
  input: SaveBookNoteFormInput;
}

keepBookNoteDraft(draft: BookNoteDraft): void              // 하나만 둔다. 앞의 것은 덮어쓴다
readBookNoteDraft(myBookId: number): BookNoteDraft | null  // 읽어도 지우지 않는다
selectBookNoteDraftTemplate(myBookId: number, templateId: BookNoteTemplateId): void
removeBookNoteDraft(myBookId?: number): void               // 주면 그 책의 것만, 생략하면 무조건 지운다

findUnsavedSectionKeys(
  template: CustomBookNoteTemplate,
  note: BookNote | null,
  contents: SaveBookNoteFormInput["contents"],
): string[]
```

- [x] **Step 1: 보관 함수의 실패하는 테스트를 쓴다**

`DRAFT`는 `myBookId: 7`, `updatedAt`이 `Date`인 `openedNote`, `input: { templateId: "ONE_SENTENCE", contents: { summary: "쓰던 글" } }`이다. `beforeEach`에서 `sessionStorage.clear()`를 부른다.

```tsx
it("보관한 노트를 날짜까지 그대로 꺼내고, 읽어도 지우지 않는다", () => {
  keepBookNoteDraft(DRAFT);
  expect(readBookNoteDraft(7)).toEqual(DRAFT);
  expect(readBookNoteDraft(7)).toEqual(DRAFT);
});

it("다른 책의 보관은 꺼내지도 고치지도 지우지도 않는다", () => {
  keepBookNoteDraft(DRAFT);
  expect(readBookNoteDraft(8)).toBeNull();
  selectBookNoteDraftTemplate(8, "FREE");
  removeBookNoteDraft(8);
  expect(readBookNoteDraft(7)).toEqual(DRAFT);
});

it("기록법만 바꾸고 쓰던 글은 남긴다", () => {
  keepBookNoteDraft(DRAFT);
  selectBookNoteDraftTemplate(7, "CUSTOM:12");
  expect(readBookNoteDraft(7)?.input).toEqual({
    ...DRAFT.input,
    templateId: "CUSTOM:12",
  });
});

it("보관한 것이 없거나 읽을 수 없으면 없는 것으로 본다", () => {
  selectBookNoteDraftTemplate(7, "CUSTOM:12");
  expect(readBookNoteDraft(7)).toBeNull();
  sessionStorage.setItem("book-note-draft", "{망가진 값");
  expect(readBookNoteDraft(7)).toBeNull();
});
```

- [x] **Step 2: `findUnsavedSectionKeys`의 실패하는 테스트를 쓴다**

기록법 12의 칸은 `c_a`, `c_b`, `c_c`이고 `CONTENTS`는 `{ c_a: "고친 글", c_b: "새 글", c_c: "  " }`이다. `NOTE`는 기록법 12로 썼고 `c_a`에만 저장된 글이 있다. `OTHER_NOTE`는 기록법 13으로 썼다.

```ts
it("글이 있지만 저장된 글이 없는 칸만 찾는다", () => {
  expect(findUnsavedSectionKeys(TEMPLATE, NOTE, CONTENTS)).toEqual(["c_b"]);
});

it("새 노트나 다른 기록법으로 쓴 노트면 글이 있는 칸이 모두 해당한다", () => {
  expect(findUnsavedSectionKeys(TEMPLATE, null, CONTENTS)).toEqual(["c_a", "c_b"]);
  expect(findUnsavedSectionKeys(TEMPLATE, OTHER_NOTE, CONTENTS)).toEqual(["c_a", "c_b"]);
});
```

- [x] **Step 3: 로그아웃 테스트를 쓴다**

`useAuthProvider`를 `renderHookWithClient`로 실행하고 `DRAFT`를 보관한다.

```tsx
it("로그아웃하면 보관한 노트를 지우고, 세션 만료면 남긴다", () => {
  notifySessionExpired("만료");
  expect(readBookNoteDraft(7)).toEqual(DRAFT);
  notifyLoggedOut();
  expect(readBookNoteDraft(7)).toBeNull();
});
```

두 알림은 `entities/user`의 `auth-transition`에 있다. jsdom은 `window.location.replace`를 구현하지 않아 콘솔에 "Not implemented"를 남기지만 던지지는 않는다.

- [x] **Step 4: 실패를 확인한다**

Run: `npx vitest run src/features/save-book-note/lib src/app/_providers`
Expected: 새 모듈을 찾지 못해 FAIL

- [x] **Step 5: 구현한다**

저장 키는 `"book-note-draft"` 하나다. `openedNote.updatedAt`은 꺼낼 때 `Date`로 되돌린다. `onLoggedOut`의 `queryClient.clear()` 옆에서 `removeBookNoteDraft()`를 부른다. 계정 삭제도 이 경로를 지난다. 노트 폼은 `findUnsavedKeys(target)`을 `findUnsavedSectionKeys(target, note, getValues("contents"))`로 바꾼다.

- [x] **Step 6: 통과를 확인하고 커밋한다**

Run: `npm run check`
Expected: 구조·타입·린트·테스트 통과

커밋 제목: `(features/save-book-note): ✨ 다른 화면에 다녀오는 동안 쓰던 노트를 보관할 수 있게 함`

---

### Task 2: 만들기와 수정 페이지

이 작업이 끝나면 주소로 열 수 있다. 노트 폼의 버튼은 작업 3에서 바꾸므로, 그사이에는 창이 그대로 열리고 긴 폼은 창 안에서 스크롤되지 않는다. 작업 3과 함께 합쳐야 한다.

**Files:**
- Create: `src/views/book-note-template-view.tsx` · `src/widgets/library-breadcrumb/{index.ts,ui/index.ts,ui/library-breadcrumb.tsx}` · `src/app/(main)/library/[id]/note-templates/new/page.tsx` · `src/app/(main)/library/[id]/note-templates/[templateId]/edit/page.tsx`
- Modify: `src/features/save-book-note-template/ui/save-book-note-template-form.tsx` · `lib/get-save-book-note-template-error-message.ts` · `src/entities/book-note/hooks/useFetchCustomBookNoteTemplates.ts` · `src/views/my-book-detail-view.tsx`(안의 `Breadcrumb`를 widget으로 바꾼다)
- Test: `src/views/book-note-template-view.test.tsx` · `src/features/save-book-note-template/ui/save-book-note-template-form.test.tsx`

**Interfaces:**
- Consumes: 작업 1의 `readBookNoteDraft`, `selectBookNoteDraftTemplate`, `findUnsavedSectionKeys`
- Produces:

```ts
CreateBookNoteTemplateView(props: { myBookId: number })
EditBookNoteTemplateView(props: { myBookId: number; templateId: number })
/** "서재" 뒤에 이어 붙는다. 마지막 항목이 지금 화면이고, `href`가 있으면 링크다. */
LibraryBreadcrumb(props: { items: { label: string; href?: string }[] })
useFetchCustomBookNoteTemplates(options?: { refetchOnMount?: "always" })
```

`SaveBookNoteTemplateForm`의 props는 그대로다.

- [x] **Step 1: 폼 테스트를 페이지에 맞춰 고친다**

`renderForm`에서 `Dialog`를 벗기고 `onCancel`과 `unmount`도 돌려준다. "칸의 메뉴에서 ESC를 누르면 메뉴만 닫힌다"는 `onOpenChange` 대신 `onCancel`이 불리지 않는지 본다. 400의 기대 문구를 새 문구로 바꾼다. 그리고 새 테스트를 더한다.

```tsx
it("저장이 끝나기 전에 화면을 떠나면 결과를 알리지 않는다", async () => {
  let finish: (value: unknown) => void = () => {};
  vi.spyOn(apiClient, "post").mockReturnValue(
    new Promise((resolve) => {
      finish = resolve;
    }) as never,
  );
  const { onSaved, unmount } = renderForm();
  write("이름", "소설 노트");
  write("1번째 칸 이름", "인물");
  clickButton("만들기");
  await screen.findByRole("button", { name: "만드는 중…" });

  unmount();
  await act(async () => finish(CREATED));

  expect(onSaved).not.toHaveBeenCalled();
});
```

- [x] **Step 2: 화면 테스트를 쓴다**

`vi.mock("next/navigation")`의 `useRouter`는 `vi.hoisted`로 만든 `{ replace }`를 돌려준다. 가짜 `get`은 `/api/my-book/7`과 `/api/book-note/custom-templates`에 답하고, 만들기 응답은 ID 12다. `DRAFT`는 작업 1과 같다.

| 테스트 이름 | 준비 | 확인할 것 |
|---|---|---|
| 만들면 보관한 노트에서 새 기록법을 고르고 책으로 돌아간다 | `DRAFT` 보관 | `readBookNoteDraft(7)?.input`이 `{ templateId: "CUSTOM:12", contents: { summary: "쓰던 글" } }`, `replace`가 `"/library/7"`로 한 번 |
| 보관한 노트가 없어도 만들고 돌아간다 | 보관 없음 | `readBookNoteDraft(7)`이 `null`, `replace("/library/7")` |
| 취소하면 보관한 노트를 그대로 두고 돌아간다 | `DRAFT` 보관 | `post` 없음, 보관이 `DRAFT` 그대로, `replace("/library/7")` |
| 수정은 새로 받은 목록으로 연다 | 캐시에는 칸 둘, 응답에는 칸 셋 | 응답 전에는 `이름` 입력칸이 없고, 받은 뒤 `3번째 칸 이름`이 보인다 |
| 저장하지 않은 글이 있는 칸을 빼면 먼저 묻는다 | `openedNote: null`, `contents: { c_b: "쓰던 글" }` 보관. `장면`(`c_b`)을 빼고 저장 | `alertdialog`가 보이고 `put` 없음 |
| 지운 기록법이면 안내한다 | 목록 응답 `[]` | `이미 지운 기록법이에요`, 링크 `책으로 돌아가기`의 `href`가 `/library/7` |
| 목록을 못 불러오면 다시 시도하게 한다 | 목록 조회 실패 | `기록법을 불러오지 못했어요`와 버튼 `다시 시도` |

- [x] **Step 3: 실패를 확인한다**

Run: `npx vitest run src/views/book-note-template-view.test.tsx src/features/save-book-note-template/ui`
Expected: 새 화면 모듈이 없고, 떠난 뒤에도 `onSaved`가 불려 FAIL

- [x] **Step 4: 폼에서 창 부품을 뺀다**

`DialogForm`은 `<form>`으로, `DialogBody`는 같은 간격(`flex flex-col gap-7`)의 `<div>`로 바꾸고 `useDialogCloseLock`을 지운다. 버튼 줄의 `DialogFooter`는 노트 폼처럼 남긴다. 뺀 칸을 묻는 `AlertDialog`도 남긴다. `onSaved`는 아직 화면에 있을 때만 부른다. StrictMode가 effect를 두 번 실행하므로, 화면에 있는지 적는 ref는 effect가 시작할 때 다시 켠다. "`Dialog` 안에 넣어 쓴다"는 주석도 고친다.

- [x] **Step 5: 화면과 라우트를 만든다**

- 바깥 여백과 `h1`은 `settings-view.tsx`와 같고, 폼의 폭은 `max-w-120`이다. `h1` 위에 `서재 / <책 제목> / 내 기록법 만들기`(수정은 `기록법 수정`)를 둔다. 책 제목은 `useFetchMyBookDetail`로 받아 서재 상세로 링크하고, 아직 없거나 실패했으면 `책 상세`라고 쓴다. 이 조회가 실패해도 폼은 보인다.
- 수정은 `refetchOnMount: "always"`로 조회하고 `isFetchedAfterMount`가 될 때까지 스켈레톤을 보인다. 받은 기록법은 폼이 열려 있는 동안 바뀌지 않게 `useState`로 붙든다.
- 보관한 노트는 목록을 받은 뒤에 그리는 안쪽 컴포넌트에서 읽는다. 바깥은 서버에서도 그려져 `sessionStorage`가 없다.
- 저장과 취소 모두 `/library/{myBookId}`로 `router.replace`한다.
- 두 `page.tsx`는 `library/[id]/page.tsx`처럼 ID가 양의 정수가 아니면 `notFound()`다. `metadata.title`은 `내 기록법 만들기`, `기록법 수정`이다.

- [x] **Step 6: 통과를 확인하고 커밋한다**

Run: `npm run check`
Expected: 통과. `my-book-detail-view.test.tsx`도 고치지 않고 통과한다

커밋 제목: `(views): ✨ 내 기록법을 만들고 고치는 페이지 추가`

---

### Task 3: 노트 폼에서 페이지로 갔다가 돌아와 이어 쓰기

**Files:**
- Modify: `src/features/save-book-note/ui/save-book-note-form.tsx` · `hooks/useSaveBookNoteForm.ts` · `lib/to-form-input.ts` · `src/widgets/my-book-note/ui/my-book-note.tsx`
- Test: `src/widgets/my-book-note/ui/my-book-note.test.tsx` · `src/views/my-book-detail-view.test.tsx`(`next/navigation` mock만 더한다)

**Interfaces:**
- Consumes: 작업 1의 보관 함수, 작업 2의 두 주소
- Produces:

```ts
// SaveBookNoteFormProps: onCreateTemplate, onEditTemplate을 아래로 바꾸고 draft를 더한다
draft: BookNoteDraft | null;
/** 기록법 페이지로 떠난다. 호출부가 `draft`를 보관하고 이동한다. */
onCreateTemplate: (draft: BookNoteDraft) => void;
onEditTemplate: (templateId: number, draft: BookNoteDraft) => void;

useSaveBookNoteForm(options, note, draftInput?: SaveBookNoteFormInput)
getSaveBookNoteInput(options, note, draftInput?: SaveBookNoteFormInput): SaveBookNoteFormInput
```

- [x] **Step 1: 위젯 테스트를 고치고 더한다**

`useRouter`가 `{ push }`를 돌려주게 하고 `beforeEach`에서 `sessionStorage.clear()`를 부른다. 기록법 창을 열던 세 테스트("만든 기록법이 바로 골라지고…", "수정을 누르면 최신 기록법으로 열고…", "최신 기록법을 불러오지 못하면…")는 지우고 아래로 바꾼다. 최신 목록과 조회 실패는 작업 2의 화면 테스트가 본다.

| 테스트 이름 | 준비와 동작 | 확인할 것 |
|---|---|---|
| 기록법을 만들러 가면 쓰던 노트를 보관하고 이동한다 | 새 노트의 `한 문장`에 `쓰던 글`, `내 기록법 만들기` | 보관이 `openedNote: null`, `templateId: "ONE_SENTENCE"`, `contents.summary: "쓰던 글"`. `push("/library/7/note-templates/new")`. 노트 `put` 없음 |
| 수정을 누르면 그 기록법의 수정 주소로 간다 | `소설 노트`의 메뉴에서 `수정` | 보관이 있고 `push("/library/7/note-templates/12/edit")` |
| 돌아오면 폼이 열려 있고 새 기록법과 쓰던 글이 있다 | `templateId: "CUSTOM:12"`, `summary: "쓰던 글"` 보관, 목록 `[NOVEL]` | 버튼을 누르지 않아도 선택 칸이 `소설 노트`이고 포커스가 있다. `한 문장 정리`로 바꾸면 `쓰던 글`이 보인다. 보관은 지워져 있다 |
| 보관한 기록법이 그사이 지워졌으면 권하는 기록법으로 연다 | `templateId: "CUSTOM:99"` 보관 | `한 문장 정리`가 골라지고 쓰던 글이 있다 |
| 기록법에서 뺀 칸의 저장된 글은 남는다 | 서버 노트의 `인물`이 `removed: true`, 글 `주인공` | `인물` 칸에 `주인공`, `기록법에서 뺀 칸이에요` 안내 |
| 다녀온 사이 다른 기기에서 고친 칸은 보내지 않는다 | `openedNote`의 `reason`은 `옛 이유`, 서버 노트는 `새 이유`, 보관한 `contents`는 `summary`만 고침. 저장 | `put`의 `sections`가 `summary` 하나 |
| 되살린 글을 취소하고 다시 열면 저장된 노트로 시작한다 | 보관으로 열린 폼에서 `취소` → `수정` | `한 문장`이 저장된 값 |
| 다른 책의 노트를 보관해 뒀으면 폼을 열지 않고 그대로 둔다 | `myBookId: 8` 보관 | 선택 칸이 없고 `readBookNoteDraft(8)`이 남아 있다 |

20개 안내 테스트는 `push`가 불리지 않는지도 본다. 기록법 삭제와 메뉴 테스트는 그대로다.

- [x] **Step 2: 실패를 확인한다**

Run: `npx vitest run src/widgets/my-book-note`
Expected: 이동하지 않고 창이 열려 FAIL

- [x] **Step 3: 노트 폼이 보관한 값으로 열리게 한다**

- `getSaveBookNoteInput`은 `draftInput.contents`를 저장된 글 위에 덮고, `draftInput.templateId`는 `options`에 있을 때만 고른다.
- 비교할 노트는 `useState(draft ? draft.openedNote : latestNote)`다.
- `draft`로 열었으면 마운트될 때 `#book-note-template`을 `scrollIntoView({ block: "center" })`하고 포커스를 둔다. jsdom에는 `scrollIntoView`가 없으므로 `?.`로 부른다.
- 떠날 때의 값은 `getValues()`로 만든다. `refetchCustom`, `isOpeningEditor`, `hasEditorError`와 그 문구는 지운다. 최신 목록은 수정 페이지가 받는다.

- [x] **Step 4: 위젯에서 기록법 창을 뺀다**

- `draft`는 `useState(() => readBookNoteDraft(myBookId))`로 읽고, `isEditing`은 `draft !== null`에서 시작한다. 이 위젯은 책 정보를 받은 뒤에만 그려져 서버에서 실행되지 않는다.
- 보관은 위젯이 아니라 **노트 폼이 열린 뒤의 effect**에서 `removeBookNoteDraft(myBookId)`로 지운다. 초깃값 함수에서 지우면 StrictMode의 두 번째 실행이 빈 값을 읽는다. (검토 뒤 고침: 위젯에서 지우면 기록법 조회에 실패해 폼이 열리지 않았을 때 글을 잃는다.)
- 폼을 닫을 때 `draft`를 `null`로 바꾼다.
- `keepBookNoteDraft(draft)` 다음 줄에서 `router.push`를 부른다.
- `TemplateEditorState`, 기록법 `Dialog`, `SaveBookNoteTemplateForm` import를 지운다. `DeleteBookNoteTemplateDialog`는 남긴다.

- [x] **Step 5: 통과를 확인하고 커밋한다**

Run: `npm run check`
Expected: 통과

커밋 제목: `(widgets/my-book-note): ♻️ 내 기록법을 창 대신 페이지에서 만들고 돌아와 이어 씀`

---

### Task 4: 문서와 화면 확인

**Files:**
- Modify: `DESIGN.md` · `docs/briefs/custom-book-note-template.md`

- [x] **Step 1: 문서를 맞춘다**

`DESIGN.md`의 "밑줄 입력은 내 기록법 창에서만 쓴다"를 "내 기록법 페이지에서만 쓴다"로 고친다. 지시서 맨 위에 만들기와 수정이 페이지로 바뀌었다는 것과 spec 경로를 한 줄로 적는다. 지시서 본문은 당시 기록이라 고치지 않는다.

- [x] **Step 2: 빌드한다**

Run: `npm run build`
Expected: 성공하고, 라우트 목록에 `/library/[id]/note-templates/new`와 `/library/[id]/note-templates/[templateId]/edit`이 있다

- [x] **Step 3: 가짜 응답으로 1280px과 375px에서 확인한다**

- 노트를 쓰다가 기록법을 만들면 새 기록법이 골라져 있고 쓰던 글이 남아 있다. 취소와 브라우저 뒤로 가기도 쓰던 글이 남는다.
- 만들기 페이지에서 새로고침한 뒤 만들어도 쓰던 노트가 살아 있다.
- 만들고 돌아와서 브라우저 뒤로 가기를 눌러도 쓰던 노트 폼이 닫히지 않는다. 닫히면 멈추고 보고한다.
- 칸이 열 개일 때 저장 버튼이 하단 메뉴에 가리지 않는다.
- 두 페이지에서 메뉴의 "서재"가 현재로 표시된다.
- 키보드만으로 만들고 돌아오면 포커스가 기록법 선택 칸에 있다.

- [x] **Step 4: 커밋한다**

커밋 제목: `(docs): 📝 내 기록법이 페이지로 바뀐 것을 반영함`
