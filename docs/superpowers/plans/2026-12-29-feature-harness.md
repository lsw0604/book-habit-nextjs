# 기능 작성 하네스 기초 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 규칙 문서·자동 검사·고정된 API 계약·작업 지시서를 갖추고, 독서 기록 쓰기 기능으로 검증한 뒤 목표와 태그를 동시에 만들어 본다.

**Architecture:** 검사(1단계)와 규칙(2단계)을 먼저 세우고, 독서 기록(4단계)을 그 위에서 혼자 만들며 규칙을 고친다. 그다음 도메인별 지시서로 worktree 작업자 둘을 동시에 돌린다(5단계). 계약 스냅샷(3단계)은 백엔드를 켤 수 있을 때 끼워 넣는다.

**Tech Stack:** Next.js 16 · React 19 · TypeScript 5 · TanStack Query 5 · react-hook-form · zod 4 · `@base-ui/react` · ESLint 9 · Vitest 5(신규)

**Spec:** `docs/superpowers/specs/2026-12-29-feature-harness-design.md`

## Global Constraints

- **커밋은 사용자가 요청할 때만 한다.** 각 작업은 커밋 대신 "완료 확인"으로 끝난다.
- 레이어 규칙은 `docs/architecture.md`, 시각 규칙은 `DESIGN.md`가 우선한다.
- 새 런타임 의존성은 추가하지 않는다. 개발 의존성은 작업 1에 적은 것만 추가한다.
- 화면 문구는 한국어로 쓴다. 서버 오류는 `error.userMessage`만 보인다.
- `docs/feature-recipe.md`는 150줄 이내, `npm run check`는 1분 이내다.
- 테스트는 대상 파일 옆에 둔다. `*.test.ts`는 Node, `*.test.tsx`는 jsdom에서 돈다. 시간대는 `Asia/Seoul`로 고정한다.
- 테스트 파일은 `index.ts`에서 재노출하지 않는다.
- Next API를 쓰기 전에 `node_modules/next/dist/docs/`의 해당 문서를 읽는다.
- 파일을 지우기 전에 내용을 확인한다.

## Review Focus

설계가 직접 말하지 않았지만 사용자가 부딪힐 가능성이 큰 순서다. 괄호는 테스트를 가진 작업이다.

1. **저장 버튼을 빠르게 두 번 누름:** 기록이 한 번만 만들어진다. (작업 10)
2. **저장 실패:** 창이 열린 채 입력값이 그대로 남고 안내 문구가 보인다. (작업 10)
3. **기록이 20개를 넘는 책:** 오래된 기록이 말없이 사라지지 않고 "더 보기"로 볼 수 있다. (작업 7)
4. **끝까지 읽은 책을 다시 읽음:** 시작 쪽 기본값이 마지막 쪽이 아니라 0이다. (작업 9)
5. **시작과 종료 시각이 같음:** 다음 날(24시간)이 아니라 0분으로 처리한다. (작업 9)

## 파일 지도

| 파일 | 책임 | 작업 |
|---|---|---|
| `vitest.config.mts` · `test/render-hook-with-client.tsx` | 테스트 환경, 훅 테스트 도우미 | 1 |
| `scripts/check-slices.mjs` | 슬라이스 구조 검사 | 2 |
| `eslint.boundaries.mjs` · `scripts/check.mjs` | 경계 규칙, 통합 검사 | 3 |
| `docs/feature-recipe.md` · `docs/briefs/_template.md` | 규칙, 지시서 양식 | 4 |
| `scripts/contract-pull.mjs` · `docs/contracts/openapi.json` | 계약 스냅샷 | 5 |
| `src/entities/my-book/**` | 직접 입력한 총 쪽수 반영 | 6 |
| `src/entities/reading-log/**` | 시각 원본, 이어 불러오기 | 7 |
| `src/shared/ui/dialog.tsx` · `modal-shell.ts` | 입력용 창 | 8 |
| `src/features/save-reading-log/**` | 기록 작성·수정 | 9 · 10 |
| `src/features/delete-reading-log/**` | 기록 삭제 | 11 |
| `src/widgets/my-book-reading-logs/**` | 서재 상세의 기록 섹션 | 12 |
| `docs/briefs/reading-goal.md` · `tag.md` | 동시 작업 지시서 | 14 |

---

# 1단계: 검사

### 작업 1: 테스트 환경

**Files:**
- Create: `vitest.config.mts`, `test/render-hook-with-client.tsx`, `src/shared/lib/date.test.ts`, `test/render-hook-with-client.test.tsx`
- Modify: `package.json`, `package-lock.json`, `tsconfig.json`

**Interfaces:**
- Produces: `npm run test`(`vitest run`), 별칭 `@test/*` → `./test/*`
- Produces: `renderHookWithClient<T>(hook: () => T): { result: { current: T }; client: QueryClient }`. 클라이언트는 매번 새로 만들고 재시도를 끈다.

- [ ] **Step 1: 개발 의존성을 설치한다**

Run: `npm i -D vitest@^5.1.2 jsdom@^31.3.0 @testing-library/react@^16.3.3 @testing-library/dom@^10.4.2 @types/node@^24`
Expected: 의존성 충돌 없이 끝난다. `--force`나 `--legacy-peer-deps`가 필요하면 멈추고 보고한다.

- [ ] **Step 2: `vitest.config.mts`를 작성한다**

`test.projects`로 둘을 나눈다: `node`(`**/*.test.ts`), `dom`(`**/*.test.tsx`, jsdom).
두 프로젝트 모두 `@/*`·`@test/*` 별칭, `TZ=Asia/Seoul`, `NEXT_PUBLIC_SERVER=http://localhost:3000`을
쓰고 `node_modules`·`.next`·`.claude`를 제외한다. `tsconfig.json`의 `paths`에도 `@test/*`를 추가한다.

- [ ] **Step 3: 시간대와 도우미 테스트를 작성한다**

```ts
// src/shared/lib/date.test.ts
it("날짜 키는 한국 시간 기준이다", () => {
  expect(toDateKey(new Date("2026-01-02T15:30:00Z"))).toBe("2026-01-03");
});
```
```tsx
// test/render-hook-with-client.test.tsx
it("훅이 같은 QueryClient를 쓴다", () => {
  const { result, client } = renderHookWithClient(() => useQueryClient());
  expect(result.current).toBe(client);
});
```

- [ ] **Step 4: 도우미가 없어 실패하는지 확인한 뒤 구현한다**

Run: `npm run test` → 도우미 테스트 FAIL → `renderHookWithClient` 구현 → 2개 PASS

- [ ] **Step 5: 완료 확인** — `npx tsc --noEmit`과 `npm run lint`가 오류 없이 끝난다.

---

### 작업 2: 구조 검사와 기존 위반 정리

**Files:**
- Create: `scripts/check-slices.mjs`, `scripts/check-slices.test.ts`
- Rename: `src/features/delete-my-book/hooks/useMyBookDelete.ts` → `useDeleteMyBook.ts`(같은 폴더 `index.ts`도 수정)
- Modify(첫 줄에 `"use client";` 추가): `useFetchBookDetail` · `useSession` · `useAddMyBook` · `useCreateReadingGoalForm` · `useDeleteMyBook` · `useLoginForm` · `useRegisterForm` · `useSearchBookForm` · `useUpdateMyBook`
- Delete: 빈 폴더 `src/entities/my-book-quote`(`rmdir`를 쓴다. 비어 있지 않으면 실패하므로 안전하다)

**Interfaces:**
- Produces: `checkSlices(srcDir: string): string[]` — 위반 메시지 목록. 없으면 빈 배열.
- Produces: 직접 실행하면 위반을 출력하고 종료 코드 1, 없으면 0.

- [ ] **Step 1: 임시 폴더에 슬라이스를 만들어 검사하는 테스트를 작성한다**

| 테스트 이름 | 상황 | 기대 메시지에 포함될 것 |
|---|---|---|
| `index.ts가 없으면 위반` | `features/a/ui/x.tsx`만 있음 | `features/a`, `index.ts` |
| `빈 슬라이스는 위반` | 빈 `entities/b/` | `entities/b`, `빈 폴더` |
| `use client가 없으면 위반` | `hooks/useA.ts`가 `import`로 시작 | `useA.ts`, `use client` |
| `파일과 훅 이름이 다르면 위반` | `useA.ts`가 `useB`를 export | `useA.ts`, `useA` |
| `점으로 시작하는 폴더는 무시` | `entities/.omc/` | 위반 0건 |
| `정상 슬라이스는 통과` | 모두 충족 | 위반 0건 |

- [ ] **Step 2: 실패를 확인하고 `checkSlices`를 구현한다**

대상은 `entities`·`features`·`widgets`다. 훅 검사는 `hooks/use*.ts(x)`에만 적용하고 `*.test.*`는 뺀다.

- [ ] **Step 3: 실제 코드에서 위반을 확인한다**

Run: `node scripts/check-slices.mjs`
Expected: 11건(빈 폴더 1, 훅 이름 1, `use client` 9). 다르면 원인을 먼저 확인한다.

- [ ] **Step 4: 위 11건을 정리한다**

- [ ] **Step 5: 완료 확인** — `node scripts/check-slices.mjs`가 0으로 끝나고, `npx tsc --noEmit`과 `npm run test`가 통과한다.

---

### 작업 3: 경계 규칙과 `npm run check`

**Files:**
- Create: `eslint.boundaries.mjs`, `scripts/eslint-boundaries.test.ts`, `scripts/check.mjs`
- Modify: `eslint.config.mjs`, `package.json`

**Interfaces:**
- Consumes: `scripts/check-slices.mjs`(작업 2), `npm run test`(작업 1)
- Produces: `boundaryConfigs(): Linter.Config[]`(자기 슬라이스도 별칭으로 부르지 않으므로 슬라이스 목록 없이 레이어 단위로 막는다), `npm run check`

- [ ] **Step 1: `new ESLint().lintText(code, { filePath })`로 검사하는 테스트를 작성한다**

| 파일 위치 | import | 결과 |
|---|---|---|
| `src/entities/book/ui/x.tsx` | `@/features/login` | 오류 |
| `src/shared/ui/x.tsx` | `@/entities/book` | 오류 |
| `src/features/login/ui/x.tsx` | `@/features/register` | 오류 |
| `src/views/x.tsx` | `@/entities/book/model/book.model` | 오류 |
| `src/features/login/ui/x.tsx` | `../../register` | 오류 |
| `src/features/login/ui/x.tsx` | `next/link` | 오류 |
| `src/features/login/ui/login-form.tsx` | `next/link` | 통과(허용 목록) |
| `src/features/login/ui/login-form.tsx` | `@/features/register` | 오류(허용 목록이어도 다른 규칙은 유지) |
| `src/features/login/ui/x.tsx` | `@/entities/book`, `@/shared/ui`, `../hooks` | 통과 |
| `src/views/x.tsx` | `next/link` | 통과 |

- [ ] **Step 2: 실패를 확인하고 `boundaryConfigs`를 구현한다**

`no-restricted-imports`의 `patterns[].group`을 쓴다. ESLint는 같은 규칙의 앞 설정을 뒤 설정으로
**덮으므로**, 파일마다 적용될 패턴을 한 배열에 모은다. `next/*` 허용 파일은 "`next` 패턴만 뺀
같은 슬라이스의 배열"을 가진 블록을 맨 뒤에 둔다. 패턴 구성:

| 대상 | 금지 패턴 |
|---|---|
| 모든 레이어 | 자기보다 위 레이어: `@/<위>`, `@/<위>/**` |
| `entities`·`features`·`widgets`의 각 슬라이스 | `@/<자기 레이어>/*`, `@/<자기 레이어>/*/**`, `../../**` |
| 모든 레이어 | 다른 레이어 슬라이스의 내부: `@/{entities,features,widgets}/*/**` |
| `shared`·`entities`·`features` | `next/*` |

레이어 순서(아래→위): `shared` `entities` `features` `widgets` `views` `app`.
메시지는 한국어로, 무엇을 해야 하는지 적는다(예: "옆 슬라이스는 참조할 수 없습니다. 공유할 것은 entities나 shared로 내리세요.").

`next/*` 허용 파일 10개:
`entities/book/ui/book-overview.tsx` · `features/delete-my-book/hooks/useDeleteMyBook.ts` ·
`features/login/ui/login-form.tsx` · `features/register/ui/register-form.tsx` ·
`features/search-book/ui/search-book-form.tsx` · `features/search-book/ui/search-book-list.tsx` ·
`features/search-book/ui/search-book-recent.tsx` · `shared/api/server/server-auth.ts` ·
`shared/hooks/router/useQueryParams.ts` · `shared/ui/thumbnail.tsx`

- [ ] **Step 3: `eslint.config.mjs`에 연결하고 `.claude/**`를 무시 목록에 추가한다**

작업자의 worktree가 `.claude/` 아래에 생기면 그 안까지 검사하기 때문이다.
Run: `npm run lint` → 오류 0건, 기존 경고만 남는다.

- [ ] **Step 4: `scripts/check.mjs`를 작성한다**

`tsc --noEmit`, `eslint`, `node scripts/check-slices.mjs`, `vitest run`을 동시에 실행한다.
끝나는 대로 `[타입] 통과 (3.2초)`처럼 한 줄씩 출력하고, 실패한 검사는 출력 전체를 이어서 보인다.
하나라도 실패하면 종료 코드 1. `package.json`에 `"test"`와 `"check"`를 등록한다.

- [ ] **Step 5: 일부러 어겨서 실패하는지 확인한다**

`src/features/login/ui/login-form.tsx`에 `import "@/features/register";`를 잠시 넣고 `npm run check`가
`[린트] 실패`와 종료 코드 1을 내는지 본다. 그 줄을 지우고 다시 실행해 통과를 확인한다.

- [ ] **Step 6: 완료 확인** — `npm run check`가 1분 안에 통과한다. 걸린 시간을 기록한다.

---

# 2단계: 규칙

### 작업 4: 규칙 문서와 지시서 양식

**Files:**
- Create: `docs/feature-recipe.md`, `docs/briefs/_template.md`
- Modify: `AGENTS.md`, `CLAUDE.md`, `docs/architecture.md`, `docs/api-mapping.md`, 옛 슬라이스 이름이 주석에 있는 `src` 파일 4개

**Interfaces:**
- Consumes: `npm run check`(작업 3)
- Produces: 이후 모든 작업이 따르는 규칙. 슬라이스 이름은 설계 4-1의 표가 정본이다.

- [ ] **Step 1: `docs/feature-recipe.md`를 작성한다**

설계 4-1의 규칙을 옮기고 세 가지를 더한다: 테스트 위치와 환경(Global Constraints),
`npm run check` 사용법, 일부 세그먼트를 일부러 감출 때 `index.ts`에 이유를 주석으로 남긴다는 규칙.
예시 코드는 넣지 않고 "예시: `features/save-reading-log`"로 가리킨다.

- [ ] **Step 2: `docs/briefs/_template.md`에 설계 4-4의 양식을 그대로 옮긴다**

- [ ] **Step 3: 기존 문서를 맞춘다**

- `AGENTS.md`: 문서 참조 목록에 `@docs/feature-recipe.md`를 추가한다. 맨 위 자동 생성 블록은 건드리지 않는다.
- `CLAUDE.md`: Commands에 `npm run check`·`npm run test`를 추가하고 "No test runner is configured" 문장을 지운다.
- `docs/architecture.md`: 규칙 3에 "작성과 수정이 같은 필드를 편집하면 `save-*` 한 슬라이스로 묶는다"를 추가한다. 200줄 이내를 지킨다.
- `docs/api-mapping.md`: 예정 이름을 바꾼다.

| 지금 | 바꿀 이름 |
|---|---|
| `features/reading-log-create` · `-update` | `features/save-reading-log` |
| `features/reading-log-delete` | `features/delete-reading-log` |
| `features/book-note-save` · `-delete` | `features/save-book-note` · `features/delete-book-note` |
| `features/quote-create` · `-update` | `features/save-quote` |
| `features/quote-delete` | `features/delete-quote` |
| `features/my-book-tag-manage` | `features/manage-my-book-tag` |
| `features/reading-goal-update` · `-delete` | `features/update-reading-goal` · `features/delete-reading-goal` |
| `features/auth-logout` | `features/logout` |
| `features/user-profile-update` · `features/user-delete` | `features/update-profile` · `features/delete-account` |

`architecture.md`와 `src/`의 주석(데모 화면 3개, `reading-goal.constant.ts`)에 남은 옛 이름도 함께 바꾼다.

- [ ] **Step 4: 완료 확인**

Run: `wc -l docs/feature-recipe.md docs/architecture.md` → 150 이하, 200 이하
Run: `grep -rnE "features/(reading-log-(create|update|delete)|quote-(create|update|delete)|my-book-tag-manage|reading-goal-(create|update|delete)|book-note-(save|delete)|auth-logout|user-(profile-update|delete))" docs/api-mapping.md docs/architecture.md src` → 결과 없음

---

# 3단계: 계약

### 작업 5: 계약 스냅샷

> Step 3부터 **백엔드가 켜져 있어야 한다.** 켤 수 없으면 Step 2까지 하고 4단계로 넘어간다.

**Files:**
- Create: `scripts/contract-pull.mjs`, `scripts/contract-pull.test.ts`, `docs/contracts/openapi.json`
- Modify: `package.json`, `docs/api-spec.md`, `docs/api-mapping.md`(갱신 방법 절)

**Interfaces:**
- Produces: `npm run contract:pull`
- Produces: `stableStringify(value: unknown): string` — 객체 키를 재귀적으로 정렬하고 2칸 들여쓰기, 끝에 줄바꿈. **배열 순서는 바꾸지 않는다.**
- Produces: `diffOperations(spec: object, mappingMarkdown: string): { onlyInSpec: string[]; onlyInMapping: string[] }` — 항목은 `"GET /api/quote"` 형태.

- [ ] **Step 1: 테스트를 작성한다**

```ts
it("키 순서가 달라도 결과가 같다", () => {
  expect(stableStringify({ b: 1, a: { d: 1, c: 2 } }))
    .toBe(stableStringify({ a: { c: 2, d: 1 }, b: 1 }));
});
it("배열 순서는 유지한다", () => {
  expect(JSON.parse(stableStringify({ required: ["b", "a"] }))).toEqual({ required: ["b", "a"] });
});
it("명세와 매핑표의 차이를 찾는다", () => {
  const spec = { paths: { "/api/a": { get: {} }, "/api/b": { post: {} } } };
  const md = "| GET | `/api/a?x=` | 2 | - |\n| DELETE | `/api/c` | 1 | - |";
  expect(diffOperations(spec, md)).toEqual({ onlyInSpec: ["POST /api/b"], onlyInMapping: ["DELETE /api/c"] });
});
```

- [ ] **Step 2: 실패를 확인하고 구현한다**

주소는 `CONTRACT_URL`(기본 `http://localhost:3000/api-json`). 연결하지 못하면 "백엔드를 켠 뒤 다시 실행하세요"를
출력하고 기존 파일을 건드리지 않은 채 종료 코드 1로 끝난다. 저장한 뒤 `diffOperations` 결과를 출력한다.

- [ ] **Step 3: 스냅샷을 만든다** — `npm run contract:pull` → 두 차이 목록이 모두 비어 있다. 아니면 매핑표를 고친다.

- [ ] **Step 4: 독서 기록 계약을 대조한다**

스냅샷의 `CreateReadingLogDto`·`UpdateReadingLogDto`가 설계 5장의 표와 같은지 본다. 다르면 설계를 고친다.

- [ ] **Step 5: `docs/api-spec.md`를 줄인다**

경로·요청·응답 표와 사라진 리뷰 계열을 지운다. 부수 효과, 오류 조건, 값 규칙만 남기고 `GET /api/quote`의
필수 값을 `myBookId`로 고친다. `api-mapping.md`의 파이썬 확인 명령은 `npm run contract:pull`로 바꾼다.

- [ ] **Step 6: 완료 확인** — `npm run check` 통과. `contract:pull`을 두 번 실행해도 파일이 바뀌지 않는다.

---

# 4단계: 독서 기록

### 작업 6: 직접 입력한 총 쪽수 반영

**Files:**
- Modify: `src/entities/my-book/api/my-book.dto.ts`, `model/my-book.model.ts`, `lib/my-book.mapper.ts`, `src/views/my-book-detail-view.tsx`
- Test: `src/entities/my-book/lib/my-book.mapper.test.ts`

**Interfaces:**
- Produces: `MyBookListItemDTO.totalPage` · `MyBookDetailDTO.totalPage: number | null`(사용자 입력값)
- Produces: `MyBookDetail.totalPage: number | null`(신규) · `MyBookSummary.totalPage`(기존). 둘 다 `dto.totalPage ?? dto.book.totalPage`다.

- [ ] **Step 1: 목록과 상세 매퍼 각각에 테스트를 작성한다**

| `dto.totalPage` | `book.totalPage` | `currentPage` | `totalPage` | `progress` |
|---|---|---|---|---|
| 200 | 400 | 100 | 200 | 50 |
| `null` | 400 | 100 | 400 | 25 |
| `null` | `null` | 100 | `null` | `null` |

상세는 첫 줄에서 `pageProgressLabel`이 `"100 / 200쪽"`인지도 본다.

- [ ] **Step 2: 실패를 확인하고 DTO·모델·매퍼를 고친다**

상세 DTO에서 `description`·`stockStatus`를, 모델에서 `book.description`을, 목록 파라미터에서 `hasReview`를 지운다.
모두 백엔드에 없고 쓰는 곳도 없다. 모델의 `url` 주석은 "YES24 상품 링크"로 고친다.

- [ ] **Step 3: 서재 상세가 서지 표에 같은 쪽수를 넘기게 한다**

`BookOverview`에 `{ ...myBook.book, totalPage: myBook.totalPage }`를 넘긴다. 진행률과 서지 표의 쪽수가 어긋나지 않는다.

- [ ] **Step 4: 완료 확인** — `npm run check` 통과

---

### 작업 7: 독서 기록 조회 보강

**Files:**
- Modify: `src/entities/reading-log/model/reading-log.model.ts`, `lib/reading-log.mapper.ts`, `api/query-key.ts`, `hooks/index.ts`, `lib/index.ts`
- Create: `src/entities/reading-log/hooks/useFetchReadingLogPages.ts`, `lib/select-reading-log-pages.ts`
- Test: `lib/reading-log.mapper.test.ts`, `hooks/useFetchReadingLogPages.test.tsx`

**Interfaces:**
- Produces: `ReadingLogSummary`와 `ReadingLogDetail`에 `startTime: Date; endTime: Date`
- Produces: `readingLogQueryKeys.infiniteList(params: Omit<ReadingLogListParamsDTO, "page">)`
- Produces: `useFetchReadingLogPages(params)` → `useInfiniteQuery` 결과. `data`는 `{ items: ReadingLogSummary[]; totalCount: number }`

- [ ] **Step 1: 매퍼 테스트를 작성한다** — `startTime: "2026-01-03T14:30:00.000Z"`가 같은 시각의 `Date`가 되고 `timeRangeLabel`은 그대로 `23:30`으로 시작한다.

- [ ] **Step 2: 이어 불러오기 테스트를 작성한다**

`apiClient.get`을 `vi.spyOn`으로 대신한다. 1쪽은 항목 20개와 `hasNextPage: true`, 2쪽은 5개와 `false`, `totalCount: 25`.
- 처음에는 `items.length === 20`이고 `hasNextPage === true`
- `fetchNextPage()` 뒤에는 `items.length === 25`이고 `hasNextPage === false`
- 두 번째 요청의 `params.page === 2`

- [ ] **Step 3: 실패를 확인하고 구현한다**

`features/search-book/hooks/useSearchBook.ts`와 같은 방식이다. `select`는 모듈 수준 함수로 둔다.

- [ ] **Step 4: 완료 확인** — `npm run check` 통과. `/demo/reading-log`의 타임라인이 이전과 같다.

---

### 작업 8: 입력용 창 `Dialog`

**Files:**
- Create: `src/shared/ui/modal-shell.ts`, `src/shared/ui/dialog.tsx`, `src/shared/ui/dialog.test.tsx`
- Modify: `src/shared/ui/alert-dialog.tsx`, `src/shared/ui/index.ts`, `DESIGN.md`

**Interfaces:**
- Produces: `modalOverlayClassName` · `modalPopupClassName: string` — 지금 `alert-dialog.tsx`에 있는 딤과 본체 클래스
- Produces: `Dialog` · `DialogContent` · `DialogHeader` · `DialogTitle` · `DialogDescription` · `DialogFooter` · `DialogClose`. `Dialog`는 `@base-ui/react/dialog`의 `Root` props(`open`, `onOpenChange`, `disablePointerDismissal`)를 그대로 받는다.

- [ ] **Step 1: 테스트를 작성한다**

- 열면 `role="dialog"`이고 접근 가능한 이름이 `DialogTitle`의 글자다.
- `Escape`를 누르면 `onOpenChange(false)`가 불린다.
- `DialogClose`를 누르면 `onOpenChange(false)`가 불린다.

- [ ] **Step 2: 실패를 확인하고 구현한다**

클래스를 `modal-shell.ts`로 옮겨 두 컴포넌트가 함께 쓴다. `AlertDialog`의 모양과 동작은 바꾸지 않는다.

- [ ] **Step 3: `DESIGN.md`를 갱신한다** — 구현된 컴포넌트 목록에 Dialog를 넣고, ④ AlertDialog의 Dialog 설명에 "껍데기는 `modal-shell.ts`를 함께 쓴다"를 추가한다.

- [ ] **Step 4: 완료 확인** — `npm run check` 통과

---

### 작업 9: 기록 저장의 스키마, 변환, 요청

**Files:**
- Create: `src/features/save-reading-log/` 아래 `api/`(`save-reading-log.dto.ts` `service.ts`), `model/save-reading-log.schema.ts`, `lib/`(`resolve-reading-period.ts` `to-reading-log-request.ts` `to-form-input.ts` `invalidate-reading-log-caches.ts`), `hooks/`(`useCreateReadingLog.ts` `useUpdateReadingLog.ts`), 각 `index.ts`
- Test: `model/save-reading-log.schema.test.ts`, `lib/to-reading-log-request.test.ts`, `lib/to-form-input.test.ts`, `hooks/save-reading-log.test.tsx`

**Interfaces:**
- Consumes: `ReadingLogSummary.startTime/endTime`, `readingLogQueryKeys.infiniteList`(작업 7), `renderHookWithClient`(작업 1)
- Produces:

```ts
interface RequestCreateReadingLogDTO {
  myBookId: number; startPage: number; endPage: number;
  startTime: string; endTime: string; date: string; memo?: string;
}
type RequestUpdateReadingLogDTO = Partial<Omit<RequestCreateReadingLogDTO, "myBookId">>;

createSaveReadingLogSchema(options: { totalPage: number | null; today?: Date }): ZodObject
// 입력: startPage·endPage·memo는 string, date·startTime·endTime은 Date
// 출력: startPage·endPage가 number로 바뀐 SaveReadingLogFormValues

resolveReadingPeriod(v: Pick<SaveReadingLogFormValues, "date" | "startTime" | "endTime">):
  { startTime: Date; endTime: Date; minutes: number; endsNextDay: boolean }
toCreateReadingLogRequest(myBookId: number, v: SaveReadingLogFormValues): RequestCreateReadingLogDTO
toUpdateReadingLogRequest(v: SaveReadingLogFormValues): RequestUpdateReadingLogDTO
getNewReadingLogInput(book: { currentPage: number; totalPage: number | null }, today?: Date): DefaultValues<SaveReadingLogFormInput>
getEditReadingLogInput(log: ReadingLogSummary): SaveReadingLogFormInput

useCreateReadingLog(): 변수 RequestCreateReadingLogDTO, 결과 ReadingLogDetailDTO
useUpdateReadingLog(): 변수 { id: number; myBookId: number; payload: RequestUpdateReadingLogDTO }, 결과 ReadingLogDetailDTO
```

- [ ] **Step 1: 스키마 테스트를 작성한다** (`today`는 `2026-01-10`)

| 입력 | 결과 |
|---|---|
| 쪽 `"0"`~`"0"` | 통과, 숫자 0 |
| 시작 쪽 `""` | `시작 쪽을 입력해주세요.` |
| 종료 쪽 `""` | `종료 쪽을 입력해주세요.` |
| 쪽 `"12.5"` · `"-3"` | `숫자만 입력해주세요.` |
| 쪽 `"30"`~`"20"` | `endPage`에 `종료 쪽은 시작 쪽보다 작을 수 없어요.` |
| 총 200쪽, 종료 `"201"` | `endPage`에 `총 200쪽을 넘을 수 없어요.` |
| 총 쪽수 `null`, 종료 `"9999"` | 통과 |
| 날짜 `2026-01-11` | `미래 날짜는 기록할 수 없어요.` |
| 날짜 `2026-01-10` 23:59 | 통과(날짜만 비교) |
| 시각 없음 | `시작 시각을 입력해주세요.` / `종료 시각을 입력해주세요.` |
| 메모 500자 / 501자 | 통과 / `메모는 500자까지 쓸 수 있어요.` |

- [ ] **Step 2: 변환 테스트를 작성한다**

```ts
const base = { startPage: 10, endPage: 30, memo: "", date: new Date(2026, 0, 3) };
it("선택한 날짜와 시각을 합친다", () => {
  const r = toCreateReadingLogRequest(7, { ...base,
    startTime: new Date(2026, 0, 10, 14, 0), endTime: new Date(2026, 0, 10, 14, 35) });
  expect(r).toEqual({ myBookId: 7, startPage: 10, endPage: 30, date: "2026-01-03",
    startTime: "2026-01-03T05:00:00.000Z", endTime: "2026-01-03T05:35:00.000Z" });
});
it("자정을 넘기면 종료만 다음 날이다", () => {
  const p = resolveReadingPeriod({ date: base.date,
    startTime: new Date(2026, 0, 10, 23, 30), endTime: new Date(2026, 0, 10, 0, 20) });
  expect(p.endTime.toISOString()).toBe("2026-01-03T15:20:00.000Z");
  expect(p).toMatchObject({ minutes: 50, endsNextDay: true });
});
```

이어서 확인할 것:
- 시작과 종료가 모두 14:00이면 `minutes: 0`, `endsNextDay: false`
- 초는 버린다. 14:00:40~14:00:10도 0분이고 다음 날이 아니다.
- 생성: 메모가 공백뿐이면 `memo` 키가 없다. 수정: 메모가 비면 `memo: ""`를 보내고 `myBookId` 키가 없다.

- [ ] **Step 3: 초기값 테스트를 작성한다**

- 현재 120쪽 / 총 300쪽 → 시작 쪽 `"120"`, 종료 쪽 `""`, 날짜는 `today`, 시각은 `undefined`
- 현재 300쪽 / 총 300쪽 → 시작 쪽 `"0"`
- 현재 300쪽 / 총 쪽수 `null` → 시작 쪽 `"300"`
- 수정: 기록의 쪽, 날짜, 시각, 메모가 그대로 채워지고 메모 `null`은 `""`가 된다.

- [ ] **Step 4: 실패를 확인하고 스키마와 변환을 구현한다** — `date`는 `toDateKey`로 만든다.

- [ ] **Step 5: 캐시 테스트를 작성한다**

`apiClient.post`/`patch`를 `vi.spyOn`으로 대신하고 아래 키에 값을 심은 뒤 `getQueryState(key)?.isInvalidated`를 본다.

| 키 | 성공 | 실패 |
|---|---|---|
| `readingLog.list({ myBookId: 7 })` · `readingLog.infiniteList({ myBookId: 7 })` | `true` | `false` |
| `myBook.detail(7)` · `myBook.byIsbn("9788996991342")` · `myBook.list({})` | `true` | `false` |
| `myBook.detail(8)`(다른 책) | `false` | `false` |

수정 성공 시 `readingLog.detail(id)`의 값이 응답과 같은지도 본다.

- [ ] **Step 6: 실패를 확인하고 서비스와 훅을 구현한다**

두 훅이 `invalidateReadingLogCaches(queryClient: QueryClient, myBookId: number): void`를 함께 쓴다.
무효화를 기다리지 않는다. 기다리면 재조회가 끝날 때까지 저장 버튼이 풀리지 않는다.

- [ ] **Step 7: 완료 확인** — `npm run check` 통과

---

### 작업 10: 기록 저장 폼

**Files:**
- Create: `src/features/save-reading-log/hooks/useSaveReadingLogForm.ts`, `ui/save-reading-log-form.tsx`, `ui/index.ts`, `index.ts`
- Test: `ui/save-reading-log-form.test.tsx`

**Interfaces:**
- Consumes: 작업 9 전부
- Produces:

```ts
interface SaveReadingLogFormProps {
  myBook: { id: number; currentPage: number; totalPage: number | null };
  /** 있으면 수정, 없으면 작성. */
  log?: ReadingLogSummary;
  onSaved: () => void;
  onCancel: () => void;
}
```

- [ ] **Step 1: 테스트를 작성한다**

- `저장 버튼을 두 번 눌러도 요청은 한 번이다`: `post`를 끝나지 않는 Promise로 두고 두 번 제출하면 호출 1회
- `실패하면 입력값과 안내가 남는다`: `APIError.network()`로 실패시키면 네트워크 안내 문구가 보이고 종료 쪽 값이 유지되며 `onSaved`는 불리지 않는다
- `성공하면 onSaved가 한 번 불린다`
- `log가 있으면 PATCH를 보낸다`: 경로가 `/api/reading-log/3`이고 본문에 `myBookId`가 없다

- [ ] **Step 2: 실패를 확인하고 구현한다**

- 순서: 날짜 → 시작·종료 시각(2열) → 시작·종료 쪽(2열) → 메모 → 오류 → 버튼(취소, 저장)
- 부품: `InputDatepicker`(`toDate`는 오늘), `InputTimepicker`, `FormInput`(`inputMode="numeric"`), `Label` + `Textarea` + `FieldError`
- 시각을 둘 다 고르면 그 아래에 `50분 읽음`을, 자정을 넘기면 `다음 날까지 50분 읽음`을 `aria-live="polite"`로 보인다. 시간 문구는 `formatMinutes`를 쓴다.
- 버튼: `취소`(`outline`), `저장`(제출 중 `저장 중…`, 비활성)

- [ ] **Step 3: 완료 확인** — `npm run check` 통과

---

### 작업 11: 기록 삭제

**Files:**
- Create: `src/features/delete-reading-log/` 아래 `api/service.ts`, `hooks/useDeleteReadingLog.ts`, `ui/delete-reading-log-dialog.tsx`, 각 `index.ts`
- Test: `hooks/useDeleteReadingLog.test.tsx`, `ui/delete-reading-log-dialog.test.tsx`

**Interfaces:**
- Produces: `useDeleteReadingLog()` — 변수 `{ id: number; myBookId: number }`, 결과 `void`
- Produces: `DeleteReadingLogDialog({ log, onCancel, onDeleted }: { log: ReadingLogSummary | null; onCancel: () => void; onDeleted: () => void })`. `log`가 `null`이면 닫힌 상태다.

- [ ] **Step 1: 캐시 테스트를 작성한다** — 작업 9 Step 5의 표와 같은 키를 본다. 성공하면 `readingLog.detail(id)`가 캐시에서 사라지고, 실패하면 그대로 남는다.

- [ ] **Step 2: 창 테스트를 작성한다**

- 실패하면 창이 열린 채 오류 문구가 보이고 `onDeleted`는 불리지 않는다.
- 성공하면 `onDeleted`가 한 번 불린다.

- [ ] **Step 3: 실패를 확인하고 구현한다**

문구: 제목 `이 기록을 삭제할까요?`, 설명 `01월 03일 기록이 삭제되고 책의 진행 쪽수가 다시 계산됩니다. 되돌릴 수 없어요.`
(날짜는 `formatDate(log.date, "monthDay")`), 버튼 `취소` / `삭제`(진행 중 `삭제 중…`).
이 feature는 `save-reading-log`를 참조할 수 없으므로 무효화할 키를 직접 적는다.

- [ ] **Step 4: 완료 확인** — `npm run check` 통과

---

### 작업 12: 서재 상세에 연결

**Files:**
- Create: `src/widgets/my-book-reading-logs/ui/my-book-reading-logs.tsx`, `index.ts`
- Modify: `src/views/my-book-detail-view.tsx`

**Interfaces:**
- Consumes: `useFetchReadingLogPages`(작업 7), `Dialog`(작업 8), `SaveReadingLogForm`(작업 10), `DeleteReadingLogDialog`(작업 11)
- Produces: `MyBookReadingLogs({ myBook }: { myBook: MyBookDetail })`

- [ ] **Step 1: 위젯을 구현한다**

- 위쪽 오른쪽에 `기록 추가` 버튼(`outline`, `sm`). `ReadingLogTimeline`은 `showBook={false}`로 쓴다.
- `renderActions`에 수정·삭제 아이콘 버튼을 넣는다. `aria-label`은 `01월 03일 기록 수정`처럼 대상을 포함한다.
- 상태별 화면: 로딩은 `Skeleton`, 실패는 `EmptyState variant="error"` + 다시 시도, 없음은 `EmptyState`(`아직 독서 기록이 없어요`).
- `hasNextPage`면 `더 보기`(`ghost`) 버튼을 보인다. 불러오는 중에는 비활성이다.
- 입력 창은 `disablePointerDismissal`을 켠다. 제목은 `독서 기록 추가` / `독서 기록 수정`이다.
- 폼에 `key={log?.id ?? "new"}`를 줘서 다른 기록을 열 때 이전 입력이 남지 않게 한다.

- [ ] **Step 2: `MyBookDetailView`의 "독서 기록" 섹션에서 `MyBookRecordTable` 아래에 붙인다**

- [ ] **Step 3: 완료 확인** — `npm run check`와 `npm run build` 통과

---

### 작업 13: 독서 기록 검증과 규칙 보완

> **백엔드와 로그인된 계정이 필요하다.** 로그인은 사용자가 한다. 기록을 실제로 만들고 지우므로 시험용 책을 하나 정해 두고 시작한다.

**Files:**
- Create: `docs/briefs/reading-log.md`
- Modify: `docs/feature-recipe.md`, `docs/api-mapping.md`

- [ ] **Step 1: 포트 4000의 `/library/[id]`에서 확인한다**

- [ ] 어제 날짜로 기록을 추가하면 어제 칸에 나타나고 진행 쪽수가 바뀐다.
- [ ] 23:30~00:20은 50분으로 저장된다.
- [ ] 메모를 지우고 저장한 뒤 새로고침해도 비어 있다.
- [ ] 가장 최근 기록을 지우면 진행 쪽수가 이전 기록 기준으로 돌아간다.
- [ ] "읽고 싶음" 책에 첫 기록을 추가하면 "읽는 중"으로 바뀐다.
- [ ] 총 쪽수를 넘는 입력은 요청 없이 막힌다.
- [ ] 375px 폭에서 창이 아래에서 올라오고 입력칸이 가려지지 않는다.
- [ ] 키보드만으로 추가부터 삭제까지 할 수 있다.

- [ ] **Step 2: `docs/briefs/reading-log.md`에 설계 5장을 양식대로 옮긴다** — 이후 지시서의 본보기다.

- [ ] **Step 3: 만들면서 규칙과 달라진 점을 `docs/feature-recipe.md`에 반영한다** — 150줄 이내를 지킨다. `api-mapping.md`에서 만든 슬라이스를 굵게 바꾼다.

- [ ] **Step 4: 완료 확인** — `npm run check` 통과. 확인하지 못한 항목은 "확인 안 됨"으로 보고한다.

---

# 5단계: 동시 작업 시험

### 작업 14: 지시서 두 개

**Files:**
- Create: `docs/briefs/reading-goal.md`, `docs/briefs/tag.md`

- [ ] **Step 1: 목표 지시서를 작성한다**

| 항목 | 내용 |
|---|---|
| 만들 것 | `features/update-reading-goal`, `features/delete-reading-goal` · 수정: `features/create-reading-goal`(폼이 저장 요청을 직접 호출, `onSaved` 콜백) |
| 계약 | `PATCH /api/reading-goal/{id}`는 `{ targetValue }`만, 정수 1 이상. `DELETE`는 응답 없음 |
| 서버 동작 | 같은 연도·월·지표의 목표를 또 만들면 409 |
| 문구 | 409는 `이미 등록한 목표예요.` |
| 단위 | `MINUTES`는 시간으로 입력받아 60을 곱해 보낸다. 초기값은 60으로 나눠 반올림한다 |
| 캐시 영향 | 공통 `readingGoalQueryKeys.list._def` 무효화 · 수정은 `detail(id)` 교체 · 삭제는 `detail(id)` 제거 |
| 고칠 수 있는 파일 | `src/entities/reading-goal/**` · `src/features/{create,update,delete}-reading-goal/**` · `src/views/reading-goal-demo-view.tsx` |
| 테스트할 동작 | 단위 변환 왕복, 0·소수 거부, 409 문구, 위 캐시 표 |

- [ ] **Step 2: 태그 지시서를 작성한다**

| 항목 | 내용 |
|---|---|
| 만들 것 | `entities/tag`(조회), `features/manage-my-book-tag`(추가·제거) |
| 계약 | `GET /api/tag?query=&limit=`(기본 10, 초성 검색) · `POST /api/my-book-tag { myBookId, tagValue }`(1~30자) · `DELETE /api/my-book-tag/{id}`의 `id`는 태그가 아니라 **연결**의 ID |
| 서버 동작 | 없는 태그는 자동 생성. 이미 붙은 태그는 409. 제거해도 태그 자체는 남는다 |
| 문구 | 409는 `이미 붙인 태그예요.` |
| 입력 | 앞뒤 공백 제거. 검색어가 비면 조회하지 않는다. 300ms 지연은 `usehooks-ts`의 `useDebounceValue`를 쓴다 |
| 캐시 영향 | 추가: `myBookTagQueryKeys.list(myBookId)` · `tagQueryKeys.list._def` · `publicTagQueryKeys.list._def` · 제거: `myBookTagQueryKeys.list(myBookId)` · `publicTagQueryKeys.list._def` |
| 화면 | 알약형 배지를 쓰지 않는다. 지금 `MyBookTagList`의 글자 표현을 유지한다. 다시 붙일 수 있으므로 제거 확인 창은 두지 않는다 |
| 고칠 수 있는 파일 | `src/entities/tag/**` · `src/entities/my-book-tag/**` · `src/features/manage-my-book-tag/**` · `src/views/my-book-tag-demo-view.tsx` |
| 테스트할 동작 | 공백·30자·31자, 빈 검색어, 409 문구, 위 캐시 표 |

- [ ] **Step 3: 완료 확인** — 두 지시서의 "고칠 수 있는 파일"이 하나도 겹치지 않는다. 계약을 스냅샷과 대조한다(작업 5를 못 했으면 백엔드 저장소의 DTO와 대조한다).

---

### 작업 15: 동시 실행과 회고

> **시작 조건 두 가지를 사용자에게 확인받는다:** ① 지금까지의 변경을 모두 커밋해도 되는지 ② 작업자 둘을 시작해도 되는지.
> 커밋하지 않으면 worktree에 규칙과 검사가 없으므로 시작하지 않는다.

- [ ] **Step 1: 시작 상태를 확인한다** — `git status --short`가 비어 있고 `npm run check`가 통과한다. 시작 커밋을 적어 둔다.

- [ ] **Step 2: 작업자 둘을 각자의 worktree에서 동시에 시작한다**

각 작업자에게 전달할 것: 지시서 경로, `docs/feature-recipe.md`, 본보기 `features/save-reading-log`, 준비 명령
`npm ci && npx next typegen`, "서버를 띄우지 말 것", "목록 밖 파일이 필요하면 멈추고 보고할 것",
자기 브랜치에는 커밋해도 되지만 push는 하지 않을 것.

- [ ] **Step 3: 병합 전에 각 브랜치를 점검한다**

Run: `git diff --name-only <시작 커밋>...<브랜치>` → 전부 지시서의 목록 안에 있다. diff를 규칙 문서와 대조한다.

- [ ] **Step 4: 하나씩 병합하고 매번 `npm run check`를 돌린다** — 충돌이 나면 해결 전에 원인을 적어 둔다.

- [ ] **Step 5: 함께 확인한다** — `npm run build` 통과. 포트 4000에서 `/demo/reading-goal`과 `/demo/my-book-tag`를 본다.

- [ ] **Step 6: 결과를 설계의 성공 기준과 비교해 보고한다**

| 기준 | 측정 |
|---|---|
| 병합 충돌 없음 | 충돌 파일 수 |
| 배정 밖 파일 수정 없음 | Step 3 결과 |
| 규칙과 다른 구현을 문서나 검사에 반영 | 작업자가 "스스로 정한 것" 목록과 처리 결과 |

다음에 동시에 진행할 작업자 수와 도메인(독서 노트, 인용구)은 이 결과를 보고 사용자와 정한다.
