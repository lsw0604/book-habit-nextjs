# 설계: 기능 작성 하네스 기초 (feature harness)

작성일 2026-12-29 · 상태: **검토 대기** · 구현 시작 전

> 상위 문서는 `docs/architecture.md`(레이어)와 `DESIGN.md`(시각)다. 충돌하면 상위 문서가 이긴다.
> 백엔드 사실은 `book-habit-nest`의 `d63c8f8`(2026-12-18) 소스를 읽고 적었다. 실행해 확인한 것은 아니다.
> **[판단]** 표시는 작성자가 정한 것이다. 검토할 때 이 표시부터 보면 된다.

---

## 1. 의도

남은 쓰기 API 15개를 **같은 모양으로, 동시에** 만들 수 있게 한다. 독서 기록을 첫 기준 사례로
직접 만들어 규칙을 굳히고, 그다음부터는 작업자(에이전트)가 규칙·검사·지시서만 보고 진행한다.

**목표**
- 누가 만들어도 파일 구성, 이름, 저장 요청 위치, 오류 문구, 캐시 갱신이 같다.
- 어긋나면 사람이 읽기 전에 명령 하나가 잡는다.
- 두 도메인을 동시에 만들어도 같은 파일을 고치지 않는다.

**하지 않는 것**
- 코드 생성기(스캐폴딩), OpenAPI 타입 자동 생성, CI, E2E 테스트.
- 기존 기능의 전면 재작성. 6장에 적은 것만 고친다.
- `next/*` 어댑터 도입. 새 직접 import만 막는다.

**이렇게 되면 실패다**
- 규칙 문서가 길어져 작업자가 다 읽지 않는다. 규칙 문서는 **150줄 이내**로 유지한다.
- 검사가 느리거나 오탐이 많아 건너뛰게 된다. 전체 검사는 **1분 이내**가 목표다.

---

## 2. 현재 상태

| 항목 | 조사 결과 |
|---|---|
| 레이어 역방향 참조 · 옆 슬라이스 참조 · 슬라이스 내부 직접 참조 | 전부 **0건** |
| `next/*` 직접 import (`shared`·`entities`·`features`) | 11건 |
| `hooks/use*.ts` 첫 줄 `"use client"` | 25개 중 9개에 없음 |
| 저장 요청 위치 | UI가 직접 4곳(`login` `register` `add-my-book` `update-my-book`), 호출부가 주입 2곳(`create-reading-goal` `delete-my-book`) |
| 폼 오류 문구 | `message`(백엔드 원문)와 `userMessage`가 섞임 |
| 테스트 | 없음 |

**병렬 작업을 막는 환경 제약**
- worktree는 커밋에서 만들어진다. 미커밋 변경은 작업자에게 전달되지 않는다.
- `.claude/`, `docs/spec-*.md`, `docs/portability.md`, `.env.local`은 git 제외 대상이라 역시 전달되지 않는다.
- `npm run dev`는 포트 4000 고정이고, 백엔드는 `CORS_ORIGINS`에 적힌 주소만 받는다.
  다른 포트에서 띄운 화면은 백엔드 호출이 막힐 수 있다.

**계약 문서의 어긋남** (백엔드 소스와 대조)
- `docs/api-spec.md`: `GET /quote`의 필수 값을 `readingLogId`로 적었지만 실제는 `myBookId`다.
  사라진 리뷰 계열이 남아 있고, 독서 기록 요청 필드가 없다.
- `entities/my-book`: 상세와 목록 DTO 모두 백엔드에 있는 `totalPage`(사용자가 직접 입력한 쪽수)가 없어
  진행률을 책 정보의 쪽수로만 계산한다. 상세 DTO에는 사라진 `description`·`stockStatus`가 남아 있다.

---

## 3. 접근 방식

### 작업을 나누는 단위

| 방식 | 얻는 것 | 잃는 것 |
|---|---|---|
| **A. 도메인별** (채택) | `entities/<도메인>`과 그 feature를 한 작업자가 소유해 파일이 겹치지 않는다 | 도메인 하나가 크면 그 작업자를 기다린다 |
| B. 층별 (API / 훅 / UI) | 각자 같은 종류의 일만 반복한다 | 훅은 API를, UI는 훅을 기다려야 해서 실제로는 순차 작업이다 |

### 실행 방식

| 방식 | 얻는 것 | 잃는 것 |
|---|---|---|
| **A. 한 세션이 지휘, 작업자마다 worktree** (채택) | 공용 파일과 병합을 한곳에서 관리한다 | 지휘 세션이 병목이 될 수 있다 |
| B. 세션 여러 개를 직접 운영 | 작업마다 직접 대화하며 조정할 수 있다 | 공용 파일 충돌을 사람이 막아야 한다 |

### 균일성을 지키는 방법

| 방식 | 얻는 것 | 잃는 것 |
|---|---|---|
| 규칙 문서만 | 준비할 것이 거의 없다 | 지금의 어긋남이 이 방식에서 생겼다 |
| **규칙 문서 + 자동 검사** (채택) | 기계가 판정할 수 있는 규칙은 어길 수 없다 | 검사를 유지해야 한다 |
| 코드 생성기 | 시작 모양이 완전히 같다 | 규칙이 굳기 전에 만들면 생성기까지 계속 고쳐야 한다 |

---

## 4. 구성 요소

### 4-1. 기능 작성 규칙 — `docs/feature-recipe.md`

아래 규칙을 그대로 옮기고, 독서 기록 코드를 예시로 링크한다. `AGENTS.md`에서 이 문서를 가리킨다.

**슬라이스 나누기와 이름**
- 폴더 이름은 `동사-도메인`이다(`save-reading-log`, `delete-reading-log`).
- **작성과 수정이 같은 필드를 편집하면 `save-*` 한 슬라이스로 묶는다.** 나누면 옆 슬라이스를
  참조할 수 없어 폼이 중복된다.
- 편집하는 필드가 다르면 `create-*`와 `update-*`로 나눈다.
- 삭제는 항상 `delete-*`로 나눈다. 단, 한 UI가 추가와 삭제를 겸하면 `manage-*`로 묶는다(태그 칩).

| 도메인 | 슬라이스 | 근거 |
|---|---|---|
| 독서 기록 | `save-reading-log` · `delete-reading-log` | 수정이 `myBookId`를 뺀 모든 필드를 받는다 |
| 독서 목표 | `create-reading-goal`(기존) · `update-reading-goal` · `delete-reading-goal` | 수정은 `targetValue`만 받는다 |
| 독서 노트 | `save-book-note` · `delete-book-note` | `PUT` 하나가 생성과 교체를 겸한다 |
| 태그 | `manage-my-book-tag` | 칩 입력과 칩의 ×가 한 UI다 |
| 인용구 | `save-quote` · `delete-quote` | 수정이 `myBookId`를 뺀 모든 필드를 받는다 |

**파일 구성** (필요한 것만 만든다)

```
features/save-reading-log/
├─ api/    save-reading-log.dto.ts · service.ts · index.ts
├─ model/  save-reading-log.schema.ts · index.ts
├─ lib/    to-<동작>-<도메인>-request.ts · index.ts
├─ hooks/  use<동작><도메인>.ts · use<동작><도메인>Form.ts · index.ts
├─ ui/     save-reading-log-form.tsx · index.ts
└─ index.ts
```

- 요청 타입은 `Request<동작><도메인>DTO`다. 응답 타입은 entity의 DTO를 쓴다.
- 경로는 `API_ENDPOINTS`만 쓴다. 문자열을 이어 붙이지 않는다.
- 훅 파일은 `"use client"`로 시작하고, 파일 이름과 export 이름이 같다.
- 타입만 가져올 때는 `import type`을 쓴다.

**저장 요청**
- 뮤테이션 훅은 feature가 소유하고 **그 feature의 UI가 직접 호출한다.** 호출부는 결과만
  콜백(`onSaved`, `onDeleted`)으로 받는다. 기존 6곳 중 4곳이 이 방식이다.
- 화면 이동과 창 닫기는 호출부가 콜백에서 한다. 새 뮤테이션 훅은 라우터를 쓰지 않는다. **[판단]**
- 폼은 `useFormWithSchema`와 `mutateAsync`를 쓴다. 제출 중에는 버튼을 막는다.
- 예외: `delete-my-book`은 확인 없이 지우는 경로가 있어 지금처럼 호출부가 뮤테이션을 갖는다.

**오류 문구**
- 사용자가 고칠 수 있는 입력 오류는 zod 스키마가 제출 전에 막는다.
- 서버 오류는 `error.userMessage`를 폼 하단(`errors.root`)에 보인다. 백엔드 원문인
  `message`는 화면에 쓰지 않는다.
- 상태 코드별로 다른 안내가 필요하면(예: 409 중복) feature의 `lib/`에서 `statusCode`로 문구를 고른다.
- `isCanceled`인 오류는 표시하지 않는다.
- 예외: 로그인과 회원가입은 서버 문구가 안내 역할을 하므로 그대로 둔다.

**캐시 갱신**
- 키는 entity의 queryKey 팩토리로만 만든다.
- 지시서의 "캐시 영향" 표에 적힌 것을 `onSuccess`에서 전부 갱신한다.
- 서버가 부수 효과로 다른 데이터를 바꾸면 응답을 끼워 맞추지 않고 무효화한다.
- 낙관적 갱신은 기본으로 쓰지 않는다. 필요하면 지시서에 이유를 적는다. **[판단]**

**삭제 확인**
- 되돌릴 수 없고 잃을 내용이 있으면 `AlertDialog`로 확인한다. 실패하면 창을 닫지 않고 오류를 보인다.

### 4-2. 검사 명령 — `npm run check`

네 가지를 동시에 실행하고, 하나라도 실패하면 실패로 끝난다. 각 결과는 이름을 붙여 따로 출력한다.

| 검사 | 내용 |
|---|---|
| 타입 | `tsc --noEmit` |
| 린트 | 기존 ESLint + 아래 경계 규칙 |
| 구조 | `scripts/check-slices.mjs` |
| 테스트 | `vitest run` |

`next build`는 넣지 않는다. 병합 뒤 지휘 세션이 따로 돌린다. **[판단]**

**린트 경계 규칙** — ESLint 내장 `no-restricted-imports`를 쓴다. 새 플러그인은 설치하지 않는다.
1. 하위 레이어에서 상위 레이어 import 금지
2. `entities`·`features`·`widgets`에서 같은 레이어의 다른 슬라이스 import 금지
3. 슬라이스 내부 경로 import 금지(`@/entities/book/model/...`)
4. `entities`·`features`·`widgets`에서 `../../`로 시작하는 import 금지(현재 0건)
5. `shared`·`entities`·`features`의 `next/*` 직접 import 금지. 기존 11건은 파일 단위로 허용 목록에 둔다.

> 구현 주의: ESLint flat config에서 같은 규칙을 두 번 설정하면 합쳐지지 않고 **뒤의 것이
> 앞의 것을 덮는다.** 레이어마다 금지 패턴을 한 배열로 모아 규칙을 한 번만 설정한다.
> 자기 슬라이스도 별칭으로 부르지 않으므로 레이어 별칭을 통째로 막으면 되고, 새 슬라이스도 자동으로 포함된다.

**구조 검사** — 린트로 보기 어려운 것만 본다.
- 슬라이스마다 비어 있지 않은 `index.ts`가 있다. 세그먼트를 모두 재노출하라고 강제하지는 않는다 —
  `widgets/navigation`처럼 내부 구현을 일부러 감춘 슬라이스가 4개 있다.
- `hooks/use*.ts`가 `"use client"`로 시작하고 파일 이름과 같은 이름을 export한다.
- 빈 슬라이스 폴더가 없다.

**테스트 범위** — 입력값 변환과 캐시 갱신만 테스트한다.
- 스키마: 경계값과 거부해야 하는 입력
- 요청 변환 함수: 날짜, 시각, 단위
- 뮤테이션 훅: 성공 시 지시서의 키가 전부 무효화되는지, 실패 시 유지되는지
- 개발 의존성으로 `vitest`, `jsdom`, `@testing-library/react`(와 필수 동반 패키지 `@testing-library/dom`)를
  추가한다. Vitest 5가 요구하므로 `@types/node`를 20에서 24로 올린다.

### 4-3. API 계약 — `docs/contracts/openapi.json`

- `npm run contract:pull`이 `http://localhost:3000/api-json`을 받아 키를 정렬해 저장한다.
  정렬하는 이유는 바뀐 내용만 diff에 남기기 위해서다.
- 작업자는 이 파일만 계약으로 본다. 백엔드 저장소나 실행 중인 서버를 직접 보지 않는다.
- Swagger에 드러나지 않는 부수 효과는 지시서의 "서버 동작"에 적는다.
- 스냅샷을 만든 뒤 `docs/api-spec.md`에는 표를 중복해 두지 않고, 스냅샷에 없는 설명만 남긴다.
- `docs/api-mapping.md`의 예정 슬라이스 이름을 4-1의 이름으로 고친다.
- 스냅샷을 만들 때 **백엔드가 한 번 켜져 있어야 한다.** 독서 기록은 5장의 계약으로 먼저 시작할 수 있다.

### 4-4. 작업 지시서 — `docs/briefs/_template.md`

도메인마다 `docs/briefs/<도메인>.md`를 하나 만든다. 지휘 세션이 쓰고 작업자는 고치지 않는다.

```markdown
# 작업 지시서: <도메인>

## 결과
사용자가 할 수 있게 되는 일을 한두 문장으로 적는다.

## 만들 것
슬라이스와 파일 목록. 이미 있는 것은 "수정"으로 표시한다.

## 계약
openapi.json의 경로와 스키마 이름, 입력 제한.

## 서버 동작
응답에 드러나지 않는 부수 효과.

## 캐시 영향
| 동작 | 갱신할 키 |

## 고칠 수 있는 파일
이 목록 밖은 고치지 않는다. 필요하면 멈추고 "공용 변경 요청"에 적는다.

## 완료 기준
- [ ] npm run check 통과
- [ ] (도메인별 동작 기준)

## 보고 양식
- 만든 것과 고친 것
- 검사 결과(실패했으면 출력 그대로)
- 공용 변경 요청
- 규칙이 애매해서 스스로 정한 것
```

**지휘 세션만 고치는 공용 파일**
- `src/shared/**` · `src/app/**` · `src/views/**`(도메인의 데모 화면 제외) · `src/widgets/**`
- 지시서에 배정되지 않은 `src/entities/**`와 `src/features/**`
- `docs/**` · `DESIGN.md` · `AGENTS.md` · `CLAUDE.md`
- `package.json` · `package-lock.json` · `eslint.config.mjs` · `scripts/**` · 테스트 설정

작업자는 feature와 entity까지 만들고, 실제 화면 연결은 지휘 세션이 한다.

**진행 절차**
1. 지휘 세션이 공용 변경을 먼저 끝내고 커밋한다. 작업자는 그 커밋에서 시작한다.
2. 작업자마다 worktree를 만들고 `npm ci`와 `npx next typegen`을 실행한다(생성 타입이 git에 없다). `.env.local`은 git에 없으므로,
   작업자는 백엔드를 연결한 화면 확인을 하지 않는다.
3. 작업자는 구현하고 `npm run check`를 통과시킨 뒤 보고한다.
4. 지휘 세션이 diff를 규칙과 대조하고 **하나씩** 병합한다. 병합할 때마다 `npm run check`를 돌린다.
5. 전부 병합한 뒤 화면을 연결하고, `next build`와 포트 4000 화면 확인을 한다.
6. "스스로 정한 것"을 모아 규칙 문서에 반영한다.

동시에 진행하는 작업자는 **처음에 둘**로 제한한다. **[판단]**

---

## 5. 기준 사례: 독서 기록

첫 지시서(`docs/briefs/reading-log.md`)의 내용이 된다. 이 도메인만 지휘 세션이 혼자 만들고,
화면 연결까지 해서 규칙이 실제로 통하는지 확인한다.

### 계약

`POST /api/reading-log` → `ReadingLogResponseDto`

| 필드 | 타입 | 제한 |
|---|---|---|
| `myBookId` | 정수 | 1 이상. **수정할 때는 보내지 않는다** |
| `startPage` | 정수 | 0 이상 |
| `endPage` | 정수 | `startPage` 이상, 총 쪽수 이하(총 쪽수를 알 때) |
| `startTime` | 일시(ISO) | — |
| `endTime` | 일시(ISO) | `startTime` 이상 |
| `date` | `YYYY-MM-DD` | 미래 날짜 거부 |
| `memo` | 문자열, 선택 | 500자 이하 |

- `PATCH /api/reading-log/{id}`: `myBookId`를 뺀 나머지가 모두 선택이다.
- `DELETE /api/reading-log/{id}`: 응답 데이터가 없다.
- `readingMinutes`는 서버가 계산하며, 보내면 거부된다(정의되지 않은 필드 금지).

### 서버 동작
- 생성: 책 상태가 `WANT_TO_READ`면 `CURRENTLY_READING`으로 바뀐다.
- 생성·수정·삭제: 가장 최근 기록 기준으로 책의 `currentPage`와 `lastReadAt`이 다시 계산된다.
  기록이 하나도 없으면 0과 `null`이 된다.
- 삭제: 연결된 인용구는 지워지지 않고 연결만 풀린다.

### 캐시 영향

| 동작 | 갱신할 키 |
|---|---|
| 생성·수정·삭제 공통 | `readingLogQueryKeys.list._def` · `readingLogQueryKeys.infiniteList._def` · `myBookQueryKeys.detail(myBookId)` · `myBookQueryKeys.byIsbn._def` · `myBookQueryKeys.list._def` 무효화 |
| 수정 | `readingLogQueryKeys.detail(id)`를 응답으로 교체 |
| 삭제 | `readingLogQueryKeys.detail(id)` 제거 |

- 삭제 응답에는 `myBookId`가 없으므로 삭제 요청 변수로 `{ id, myBookId }`를 받는다.
- 인용구 캐시는 `entities/quote`가 생길 때 삭제 항목에 추가한다.

### 먼저 고칠 entity
- `entities/my-book`: 상세·목록 DTO에 `totalPage`를 추가하고, 총 쪽수와 진행률을
  `myBook.totalPage ?? book.totalPage` 기준으로 계산한다. 사라진 `description`·`stockStatus`를 지운다.
  이걸 빼면 직접 입력한 쪽수를 무시하고 잘못된 상한으로 막게 된다.
- `entities/reading-log`: 모델에 `startTime`·`endTime`을 추가한다. 지금은 표시용 문자열만 있어
  수정 폼의 초기값을 채울 수 없다. 목록은 한 번에 20개만 오므로 이어서 불러오는 조회 훅과
  전용 키 `infiniteList`도 추가한다. 일반 목록과 캐시 모양이 달라 키를 나눈다.

### 폼에서 주의할 것
- `InputTimepicker`는 **오늘 날짜**를 기준으로 시각을 만든다. 그대로 보내면 어제 기록의 시각이
  오늘로 저장된다. 요청 변환 함수가 선택한 날짜와 시·분을 합친다.
- `date`는 `toDateKey`로 만든다. `toISOString().slice(0, 10)`은 한국 시간에서 하루 밀린다.
- 종료 시각이 시작 시각보다 이르면 **다음 날**로 본다(23:30~00:20). 오타를 알아챌 수 있게
  계산된 독서 시간을 입력칸 아래에 바로 보여준다. **[판단]**
- 메모를 지우면 빈 문자열을 보낸다. 필드를 빼면 기존 메모가 남는다.
- 시작 쪽의 기본값은 책의 `currentPage`, 날짜의 기본값은 오늘이다. **[판단]**

### 화면
- 서재 상세(`/library/[id]`)의 "독서 기록" 섹션에 타임라인, 추가 버튼, 기록별 수정·삭제를 붙인다.
- 작성과 수정은 입력용 창에서 한다. `shared/ui`에 `Dialog`가 없으므로 공용 변경으로 먼저 만든다.
  규격은 `DESIGN.md` ④ AlertDialog의 Dialog 설명을 따른다.
- 삭제는 항상 확인한다.

### 테스트할 것
- 어제 날짜 + 시각이 어제의 일시로 변환된다. 자정을 넘기면 종료만 다음 날이 된다.
- `endPage`가 시작보다 작거나 총 쪽수를 넘으면 막는다. 총 쪽수를 모르면 상한을 두지 않는다.
- 메모 500자는 통과하고 501자는 막는다.
- 생성·수정·삭제 뒤 위 표의 키가 모두 갱신된다.

---

## 6. 진행 순서

| 단계 | 내용 | 끝났다는 기준 |
|---|---|---|
| 1. 검사 | `npm run check`, 경계 규칙, 구조 검사, Vitest. 기존 위반 정리 | 통과하고, 일부러 어긴 코드가 실패한다 |
| 2. 규칙 | `docs/feature-recipe.md`, 지시서 양식, `AGENTS.md`·`architecture.md`·`api-mapping.md` 갱신 | 규칙 문서 150줄 이내 |
| 3. 계약 | `contract:pull`과 스냅샷 (**백엔드 필요**) | 스냅샷과 `api-mapping.md`의 오퍼레이션이 일치한다 |
| 4. 독서 기록 | 5장 전체. 만들며 규칙을 고친다 | 검사와 빌드 통과. 백엔드를 켜고 화면에서 작성·수정·삭제 확인 |
| 5. 동시 시험 | 목표와 태그를 작업자 둘이 동시에 (**커밋 필요**) | 아래 "성공 기준" |

- 3단계는 백엔드를 켤 수 있을 때 하면 되고, 1·2·4단계를 막지 않는다.
- 1단계에서 정리할 기존 위반은 훅 9개의 `"use client"` 추가, `useMyBookDelete.ts`를
  `useDeleteMyBook.ts`로 이름 변경, 빈 폴더 `entities/my-book-quote` 삭제다.
- `create-reading-goal`의 저장 요청 위치는 5단계의 목표 작업에서 맞춘다.
- **커밋은 사용자가 요청할 때만 한다.** 5단계 전에는 그때까지의 변경이 모두 커밋돼 있어야 한다.

**성공 기준** (5단계가 끝났을 때)
- 두 작업을 병합할 때 충돌이 없다.
- 작업자가 배정되지 않은 파일을 고치지 않았다.
- 규칙과 다른 구현이 있으면 원인을 규칙 문서나 검사에 반영했다.

---

## 7. 위험과 대응

| 위험 | 대응 |
|---|---|
| 독서 기록에서 만든 규칙이 다른 도메인에 안 맞는다 | 성격이 다른 목표와 태그로 시험한 뒤 노트·인용구로 넓힌다 |
| 스냅샷이 백엔드보다 낡는다 | 도메인을 시작할 때마다 지휘 세션이 `contract:pull`을 다시 실행한다 |
| 작업자가 화면을 확인하지 못한 채 끝낸다 | 완료를 "검사 통과"로만 보고하게 하고, 화면 확인은 지휘 세션의 단계로 둔다 |
| 테스트가 구현을 그대로 베껴 의미가 없다 | 지시서에 테스트할 동작을 먼저 적는다 |

---

## 8. 구현자에게 맡기는 것

- 검사 스크립트의 내부 구조와 출력 모양
- ESLint 설정에서 패턴을 조립하는 방식
- 테스트 파일 위치(한 가지로 정하고 규칙 문서에 적는다)
- 폼의 세부 배치. 단 `DESIGN.md`의 규격 안에서 정한다.
