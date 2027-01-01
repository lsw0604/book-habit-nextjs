# 작업 지시서: 독서 노트

> 지휘 세션이 쓰고 작업자는 고치지 않는다. 시작하기 전에 `docs/feature-recipe.md`를 읽는다.
> 지시서 본보기는 `docs/briefs/reading-log.md`, 코드 본보기는 `features/save-reading-log`와
> `features/delete-reading-log`다.

## 결과

서재 상세(`/library/[id]`)에서 책 한 권에 노트 하나를 쓰고, 고치고, 지울 수 있다. 기록법 다섯 가지
중 하나를 고르면 그에 맞는 질문과 입력칸이 나온다.

## 만들 것

- `entities/book-note` — 조회 두 개와 노트 표시
  - `bookNoteQueryKeys`: `templates`와 `byMyBook(myBookId)`
  - `useFetchBookNoteTemplates()`: 서버를 배포할 때만 바뀌는 값이라 `staleTime`을 `Infinity`로 둔다
  - `useFetchBookNote(myBookId)`: 아직 쓰지 않았으면 `null`이다. 숫자가 아닌 ID면 조회하지 않는다
  - `BookNoteContent({ note })`: 쓴 칸만 이름과 내용으로 보이고, 마지막 수정일을 덧붙인다
- `features/save-book-note` — 작성·수정 폼 `SaveBookNoteForm({ myBookId, note, onSaved, onCancel })`.
  `note`가 `null`이면 작성이다
- `features/delete-book-note` — 삭제 확인 창 `DeleteBookNoteDialog({ note, onCancel, onDeleted })`.
  `note`가 `null`이면 닫힌 상태다
- 지휘 세션: `widgets/my-book-note`, `views/my-book-detail-view.tsx`(독서 기록과 인용구 아래),
  아래 "서재에서 빼기와 연결"

## 계약

- `GET /api/book-note/templates` → `BookNoteTemplateResponseDto[]`. 로그인하지 않아도 된다
- `GET /api/book-note/by-my-book/{myBookId}` → `BookNoteResponseDto` 또는 `null`
- `PUT /api/book-note/by-my-book/{myBookId}`(`UpsertBookNoteDto`) → `BookNoteResponseDto`
- `DELETE /api/book-note/by-my-book/{myBookId}`: 응답 데이터가 없다

경로는 `API_ENDPOINTS.BOOK_NOTE`에 이미 있다. 칸마다 다른 글자 수 상한은 템플릿의 `maxLength`다.

## 서버 동작

- `PUT`은 보낸 칸만 바꾸고 나머지는 그대로 둔다. 공백만 보낸 칸은 지운다.
- 같은 내용을 다시 보내도 그 칸의 `updatedAt`이 바뀐다.
- 기록법(`template`)을 바꾸면 기존 칸이 모두 지워진다.
- 노트 응답의 칸에도 질문, 예시 문구, 글자 수 상한이 있다. 내 기록법은 `docs/briefs/custom-book-note-template.md`를
  본다.

## 캐시 영향

| 동작 | 갱신할 키 |
|---|---|
| 저장 | `bookNoteQueryKeys.byMyBook(myBookId)`를 응답으로 교체. `PUT` 응답이 노트 전체다 |
| 삭제 | `bookNoteQueryKeys.byMyBook(myBookId)`를 `null`로 교체한 뒤 무효화 |

책의 진행 쪽수나 상태는 바뀌지 않으므로 `myBookQueryKeys`는 건드리지 않는다.

## 폼에서 주의할 것

- **창(`Dialog`)이 아니라 노트 자리에서 바로 펼친다.** 자유 노트는 3,000자까지 쓸 수 있어, ESC 한 번에
  닫히는 창에 두면 쓴 글을 잃기 쉽다.
- 질문, 예시 문구, 상한을 코드에 적지 않는다. 템플릿 조회가 실패하면 `QueryState`로 재시도를 준다.
- 기록법은 `FormSelect`로 고르고, 고른 기록법의 설명을 아래에 보인다. 처음 쓸 때는 `recommended`인
  기록법이 골라져 있다.
- 기록법을 바꿔도 입력한 값은 폼에 남긴다. 되돌아오면 그대로 보여야 한다. 칸의 `key`는 기록법끼리
  겹치지 않으므로 한 객체에 함께 담는다. 검사와 전송은 고른 기록법의 칸만 한다.
- 앞뒤 공백을 지운 값으로 검사하고 보낸다.
- 같은 기록법이면 **바뀐 칸만** 보낸다. 비운 칸은 빈 문자열로 보낸다. 바뀐 칸이 없으면 요청하지 않고
  `onSaved`를 부른다.
- 새 노트이거나 기록법을 바꿨으면 채운 칸만 보낸다.
- 모든 칸이 비었으면 저장을 막는다.
- 이미 쓴 노트의 기록법을 바꿔 저장하면 먼저 `AlertDialog`로 확인한다. 확인하면 창을 닫고 저장하며,
  실패 안내는 폼 하단에 보인다. 취소하면 폼으로 돌아가고 입력값은 남는다.

## 모아 둔 글 가져오기

책에 남긴 인용구와 독서 기록의 메모를 골라 노트의 칸에 넣는다.

- **연결하지 않고 글로 복사한다.** 노트는 가져온 문장을 내 말로 고쳐 쓰는 자리라, 원본을 고치거나
  지워도 노트는 그대로여야 한다. 서버도 노트를 글자로만 저장한다.
- 폼은 `materials`를 받기만 한다. 인용구와 독서 기록을 모으는 일은 `widgets/my-book-note`가 한다.
- 인용구는 `"문장" (5쪽)`, 메모는 `메모 (12월 29일)`로 쓰던 글 뒤에 한 줄씩 붙인다. 메모가 없는
  기록은 보이지 않는다.
- 넣은 뒤의 남은 글자를 보이고, 칸의 상한을 넘으면 넣지 못하게 한다.
- 모아 둔 글이 없거나 불러오지 못하면 버튼을 보이지 않는다. 노트는 그대로 쓸 수 있어야 한다.
- 노트가 없을 때는 `모아 둔 인용구 3개와 메모 2개로 시작할 수 있어요.`를 함께 보인다.
- 끌어다 놓기, 노트 초안 자동 생성, 독서 기록에서 바로 인용구 남기기는 만들지 않는다.

## 화면

- 노트는 카드로 감싸지 않는다. 칸 이름은 Small + `font-medium`, 내용은 Body로 쓰고 줄바꿈을 살린다.
- 알약형 배지를 쓰지 않는다.

## 문구

- 버튼: `노트 쓰기` · `저장`(`저장 중…`) · `삭제`(`삭제 중…`) · `취소`
- 노트가 없을 때: `아직 독서 노트가 없어요`
- 모든 칸이 비었을 때: `한 칸 이상 적어주세요.`
- 상한을 넘었을 때: `<상한>자까지 쓸 수 있어요. 지금 <글자 수>자예요.`
- 기록법 변경 확인: `기록법을 바꿀까요?` / `지금 노트에 쓴 <칸 이름들>의 내용이 삭제됩니다. 되돌릴 수 없어요.` /
  `바꾸고 저장`
- 삭제 확인: `독서 노트를 삭제할까요?` / `쓴 내용이 모두 삭제됩니다. 되돌릴 수 없어요.`

## 테스트할 동작

- 처음 쓸 때 추천 기록법의 질문과 입력칸이 보인다.
- 두 칸 중 하나만 고치면 그 칸만 보낸다. 비운 칸은 빈 문자열로 보낸다. 고치지 않으면 요청이 없다.
- 새 노트는 채운 칸만 보낸다. 모든 칸이 비었거나 공백뿐이면 막는다.
- 상한과 같은 길이는 통과하고 한 글자 넘으면 막는다. 상한은 템플릿 응답을 따른다.
- 기록법을 바꿨다가 되돌리면 입력값이 남아 있다.
- 이미 쓴 노트의 기록법을 바꿔 저장하면 확인 전에는 요청이 없다. 확인하면 새 기록법의 칸만 보낸다.
- 저장하면 위 표의 키가 응답으로, 삭제하면 `null`로 바뀐다. 실패하면 그대로다.
- 저장과 삭제를 연달아 눌러도 요청은 한 번이다. 저장에 실패하면 입력값이 남는다.
- 쓰지 않은 칸은 노트에 보이지 않는다.

## 고칠 수 있는 파일

이 목록 밖은 고치지 않는다. 필요하면 멈추고 "공용 변경 요청"에 적는다.

- `src/entities/book-note/**`
- `src/features/save-book-note/**` · `src/features/delete-book-note/**`

## 서재에서 빼기와 연결

두 지시서(이 문서와 `quote.md`)가 끝난 뒤 지휘 세션이 한 번에 한다. 책을 빼면 노트와 인용구도 함께
지워지는데, 지금은 이 둘만 있는 책이 확인 없이 빠진다.

- `getMyBookDeletionLoss`가 태그 수에 더해 인용구 수와 노트 유무를 받는다. 아직 모르면 잃을 게 있는
  것으로 본다.
- `widgets/my-book-shelf-status`가 노트와 인용구를 조회해 넘긴다.
- `useDeleteMyBook`이 그 책의 노트, 인용구, 태그 캐시를 지운다. 파일에 있는 TODO도 없앤다.

## 준비

- `npm ci && npx next typegen`
- 개발 서버를 띄우지 않는다. `.env.local`이 없고, 다른 포트는 백엔드가 막을 수 있다.
- 자기 브랜치에만 커밋하고 push하지 않는다.

## 완료 기준

- [x] `npm run check` 통과
- [x] 위 "테스트할 동작"마다 대응하는 테스트가 있다
- [ ] (지휘 세션) 실제 백엔드에서 쓰기, 한 칸만 고치기, 기록법 바꾸기, 삭제가 된다

## 보고 양식

- 만든 것과 고친 것
- 검사 결과(실패했으면 출력 그대로)
- 공용 변경 요청
- 규칙이 애매해서 스스로 정한 것
