# 기능 작성 규칙 (feature recipe)

쓰기 기능(`features/*`)을 누가 만들어도 같은 모양이 되게 하는 규칙이다. **어느 레이어에 둘지**는
`docs/architecture.md`가, **어떻게 보일지**는 `DESIGN.md`가 정하고, 충돌하면 그쪽이 이긴다.
이 문서는 150줄 이내로 유지한다.

작성 예시는 `features/save-reading-log`(폼)와 `features/delete-reading-log`(삭제 확인)다.

---

## 1. 슬라이스 나누기와 이름

폴더 이름은 `동사-도메인`이다. 무엇을 한 슬라이스로 묶을지는 **편집하는 필드**로 정한다.

| 상황 | 이름 |
|---|---|
| 작성과 수정이 같은 필드를 편집한다 | `save-*` 하나로 묶는다. 나누면 옆 슬라이스를 참조할 수 없어 폼이 중복된다 |
| 작성과 수정이 편집하는 필드가 다르다 | `create-*`와 `update-*`로 나눈다 |
| 삭제 | 항상 `delete-*`로 나눈다 |
| 한 UI가 추가와 삭제를 겸한다 | `manage-*`로 묶는다 |

| 도메인 | 슬라이스 | 근거 |
|---|---|---|
| 독서 기록 | `save-reading-log` · `delete-reading-log` | 수정이 `myBookId`를 뺀 모든 필드를 받는다 |
| 독서 목표 | `create-reading-goal` · `update-reading-goal` · `delete-reading-goal` | 수정은 `targetValue`만 받는다 |
| 독서 노트 | `save-book-note` · `delete-book-note` | `PUT` 하나가 생성과 교체를 겸한다 |
| 내 기록법 | `save-book-note-template` · `delete-book-note-template` | 만들기와 수정이 이름과 칸을 모두 받는다 |
| 인용구 | `save-quote` · `delete-quote` | 수정이 `myBookId`를 뺀 모든 필드를 받는다 |
| 태그 | `manage-my-book-tag` | 추가 입력과 제거 버튼이 한 UI다 |

---

## 2. 파일 구성

필요한 것만 만든다.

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
- `hooks/use*.ts`는 `"use client"`로 시작하고, 파일 이름과 export 이름이 같다.
- 타입만 가져올 때는 `import type`을 쓴다.
- 여러 feature가 같은 입력칸을 쓰면 그 칸의 zod 스키마와 단위 변환을 entity의 `model/`과 `lib/`에 둔다.
  feature끼리는 참조할 수 없다. 폼 전체의 스키마는 각 feature가 갖는다. (예: `readingGoalTargetValueSchema`)
- 자기 슬라이스 안에서는 상대 경로를 쓴다. 별칭(`@/features/...`)은 옆 슬라이스 참조로 보고 막는다.
- 슬라이스의 `index.ts`에서 일부 세그먼트를 일부러 감추면 이유를 주석으로 남긴다.

---

## 3. 저장 요청

- 뮤테이션 훅은 feature가 소유하고 **그 feature의 UI가 직접 호출한다.** 호출부는 결과만
  콜백(`onSaved`, `onDeleted`)으로 받는다.
- 화면 이동과 창 닫기는 호출부가 콜백에서 한다. 뮤테이션 훅은 라우터를 쓰지 않는다.
- 폼은 `useFormWithSchema`와 `mutateAsync`를 쓴다.
- 중복 저장은 ref로 막고, 버튼은 뮤테이션의 `isPending`으로 막는다. 버튼만 막으면 다시 그려지기
  전의 두 번째 클릭이 통과하고, 폼의 `isSubmitting`은 그 두 번째 제출이 끝나면서 먼저 풀린다.
- ref로 막는 폼에는 `resetOnSubmit`을 쓰지 않는다. 걸러진 두 번째 제출도 성공으로 처리돼 저장 중인
  입력값이 지워진다. 비워야 하면 저장에 성공한 뒤 `resetForm()`을 부른다.
- `Dialog`에 담는 폼은 `useDialogCloseLock(isPending)`을 부른다. 저장 중에 ESC로 닫히면 실패해도
  안내를 볼 수 없다.
- `Dialog`에 담는 폼은 `<DialogForm>` 안에 `<DialogBody>`(입력칸) → `errors.root` → `<DialogFooter>` 순으로
  둔다. 칸이 많아도 입력칸만 스크롤되고, 서버 오류와 저장 버튼은 늘 보인다.
- 비울 수 있는 값(날짜 등)은 `Controller`에 `undefined`가 아니라 `null`로 넣는다. `undefined`를
  넣으면 react-hook-form이 기본값을 되살려 지울 수 없다.
- 예외: `delete-my-book`은 확인 없이 지우는 경로가 있어 호출부가 뮤테이션을 갖는다.

## 4. 오류 문구

- 사용자가 고칠 수 있는 입력 오류는 zod 스키마가 제출 전에 막는다.
- 서버 오류는 `error.userMessage`를 폼 하단(`errors.root`)에 보인다. 백엔드 원문인
  `error.message`는 화면에 쓰지 않는다.
- 상태 코드별로 다른 안내가 필요하면(예: 409 중복) `lib/`에서 `statusCode`로 문구를 고른다.
- `isCanceled`인 오류는 표시하지 않는다.
- 예외: 로그인과 회원가입은 서버 문구가 안내 역할을 하므로 `message`를 쓴다.

## 5. 조회와 캐시 갱신

- 키는 entity의 queryKey 팩토리로만 만든다.
- 로그인하지 않아도 열리는 화면에서 로그인이 필요한 조회를 하려면 `useCachedSession`으로 먼저 확인한다.
  그냥 조회하면 401이 세션 만료로 처리돼 로그인 화면으로 튕긴다.
- 지시서의 "캐시 영향" 표에 적힌 것을 `onSuccess`에서 전부 갱신한다.
- 서버가 부수 효과로 다른 데이터를 바꾸면 응답을 끼워 맞추지 않고 무효화한다.
- 무효화를 기다리지 않는다. 기다리면 재조회가 끝날 때까지 저장 버튼이 풀리지 않는다.
- 낙관적 갱신은 기본으로 쓰지 않는다. 필요하면 지시서에 이유를 적는다.

## 6. 삭제 확인

- 되돌릴 수 없고 잃을 내용이 있으면 `AlertDialog`로 확인한다.
- 실패하면 창을 닫지 않고 오류를 보인다. 지우는 동안에는 ESC로도 닫히지 않게 `onOpenChange`에서 거른다.
- 확인 창 없이 목록에서 바로 지우면, 성공한 항목의 버튼을 목록이 갱신될 때까지 막아 둔다. 무효화를
  기다리지 않으므로 지운 항목이 잠시 남고, 다시 누르면 404가 난다. (예: `features/manage-my-book-tag`)

---

## 7. 테스트

입력값 변환과 캐시 갱신은 반드시 테스트한다.

| 대상 | 확인할 것 |
|---|---|
| 스키마 | 경계값과 거부해야 하는 입력 |
| 요청 변환 | 날짜, 시각, 단위 |
| 뮤테이션 훅 | 성공하면 지시서의 키가 전부 갱신되고, 실패하면 그대로인지 |

- 대상 파일 옆에 둔다. `*.test.ts`는 Node, `*.test.tsx`는 브라우저 환경(jsdom)에서 돈다.
- 시간대는 `Asia/Seoul`로 고정돼 있다.
- 훅은 `@test/render-hook-with-client`의 `renderHookWithClient`로 실행한다.
- 서버 호출은 `vi.spyOn(apiClient, "post")`처럼 대신한다. 실제 서버를 부르지 않는다.
- 테스트 파일은 `index.ts`에서 재노출하지 않는다.

## 8. 검사

```bash
npm run check   # 타입 · 린트(레이어 경계 포함) · 슬라이스 구조 · 테스트를 동시에 실행
```

- 작업을 끝냈다고 말하기 전에 통과해야 한다. 실패하면 출력을 그대로 보고한다.
- 검사를 통과시키려고 규칙이나 허용 목록(`eslint.boundaries.mjs`)을 고치지 않는다.
  규칙이 틀렸다고 판단되면 멈추고 보고한다.
- `next build`와 화면 확인은 포함되지 않는다. 화면에 연결한 사람이 따로 한다.

## 9. 여러 작업을 동시에 할 때

- 도메인마다 `docs/briefs/<도메인>.md`를 하나 쓴다. 양식은 `docs/briefs/_template.md`다.
- 작업자는 지시서의 "고칠 수 있는 파일"만 고친다. 다른 파일이 필요하면 멈추고 보고한다.
- 공용 파일과 화면 연결, 병합은 지휘 세션이 맡는다.
- 스키마나 요청 변환이 있는 슬라이스는 `test-writer` agent(`.claude/agents/test-writer.md`)가 지시서만 보고
  테스트를 먼저 쓰고, 구현 작업자는 그 브랜치에서 시작한다. 같은 작업자가 둘 다 쓰면 구현을 옮긴 테스트가 된다.
- 테스트와 구현이 어긋나면 지휘 세션이 지시서를 기준으로 판정한다. 테스트가 틀렸으면 고친 지시서로
  `test-writer`를 다시 부른다. 구현 작업자도 테스트 작성자도 상대 코드에 맞춰 고치지 않는다.
