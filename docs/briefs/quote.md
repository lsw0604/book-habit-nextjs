# 작업 지시서: 인용구

> 지휘 세션이 쓰고 작업자는 고치지 않는다. 시작하기 전에 `docs/feature-recipe.md`를 읽는다.
> 지시서 본보기는 `docs/briefs/reading-log.md`, 코드 본보기는 `features/save-reading-log`와
> `features/delete-reading-log`다.

## 결과

서재 상세(`/library/[id]`)에서 책의 문장을 쪽수와 함께 남기고, 고치고, 지울 수 있다.

## 만들 것

- `entities/quote` — 목록 조회와 표시
  - `quoteQueryKeys`: `list(myBookId)`
  - `useFetchQuotes(myBookId)`: 숫자가 아닌 ID면 조회하지 않는다
  - `QuoteList({ quotes, renderActions })`: `renderActions(quote)`로 항목마다 버튼을 받는다
- `features/save-quote` — 작성·수정 폼 `SaveQuoteForm({ myBook, quote?, onSaved, onCancel })`.
  `myBook`은 `{ id, currentPage, totalPage }`다. `Dialog` 안에 넣어 쓴다
- `features/delete-quote` — 삭제 확인 창 `DeleteQuoteDialog({ quote, onCancel, onDeleted })`.
  `quote`가 `null`이면 닫힌 상태다
- 지휘 세션: `widgets/my-book-quotes`, `views/my-book-detail-view.tsx`(독서 기록 아래, 독서 노트 위),
  서재에서 빼기 연결(`docs/briefs/book-note.md`의 "서재에서 빼기와 연결")

만들지 않는 것:

- **독서 기록과의 연결**(`readingLogId`, `readingLogDate`). 쪽수만으로 문장을 다시 찾을 수 있어 첫
  버전에서는 다루지 않는다. 모델과 화면에도 넣지 않는다. 나중에 넣는다면 독서 기록을 고치거나 지울 때
  인용구 목록도 함께 갱신해야 한다.
- 단건 조회(`GET /api/quote/{id}`). 목록에 모든 값이 있다.

## 계약

- `GET /api/quote?myBookId=` → `QuoteResponseDto[]`. 페이지로 나뉘지 않고 전부 온다
- `POST /api/quote`(`CreateQuoteDto`) → `QuoteResponseDto`
- `PATCH /api/quote/{id}`(`UpdateQuoteDto`) → `QuoteResponseDto`
- `DELETE /api/quote/{id}`: 응답 데이터가 없다

| 필드 | 타입 | 제한 |
|---|---|---|
| `myBookId` | 정수 | 1 이상. 수정할 때는 보내지 않는다 |
| `page` | 정수 | 0 이상, 총 쪽수 이하(총 쪽수를 알 때) |
| `content` | 문자열 | 빈 문자열 거부 |

경로는 `API_ENDPOINTS.QUOTE`에 이미 있다. 서버에 없는 제한 하나를 화면에서 더한다: `content`는
1,000자까지다.

## 서버 동작

- 목록은 쪽 순서이고, 같은 쪽이면 먼저 남긴 순서다. 화면에서 다시 정렬하지 않는다.
- 서버는 공백만 있는 `content`를 막지 않는다. 화면에서 막는다.
- `readingLogId`를 빼고 수정하면 기존 연결이 그대로 남는다.

## 캐시 영향

| 동작 | 갱신할 키 |
|---|---|
| 작성·수정·삭제 | `quoteQueryKeys.list(myBookId)` 무효화 |

수정과 삭제도 어느 책의 목록을 갱신할지 알아야 하므로 요청 변수로 `myBookId`를 함께 받는다.
책의 진행 쪽수나 상태는 바뀌지 않으므로 `myBookQueryKeys`는 건드리지 않는다.

## 폼에서 주의할 것

- 새로 남길 때 쪽의 기본값은 책의 `currentPage`다. 0이면 비워 둔다.
- 총 쪽수는 `myBook.totalPage`를 쓴다. 모르면 상한을 두지 않는다.
- 내용은 앞뒤 공백을 지운 값으로 검사하고 보낸다. 가운데 줄바꿈은 남긴다.
- 수정할 때는 `page`와 `content`만 보낸다.

## 화면

- 목록은 `divide-y divide-border`로 나눈 줄이다. 항목마다 카드로 감싸지 않는다.
- 문장은 `<blockquote>`에 Body로 쓰고 줄바꿈을 살린다. 쪽수는 Micro + `font-mono`로 아래에 둔다.
- 알약형 배지를 쓰지 않는다.

## 문구

- 창 제목: `인용구 추가` / `인용구 수정` / `이 인용구를 삭제할까요?`
- 입력칸 라벨: `문장` · `쪽`
- 버튼: `인용구 추가` · `저장`(`저장 중…`) · `삭제`(`삭제 중…`) · `취소`
- 수정·삭제 버튼의 읽는 이름: `<쪽>쪽 인용구 수정` / `<쪽>쪽 인용구 삭제`
- 목록이 비었을 때: `아직 남긴 인용구가 없어요`
- 삭제 설명: 지울 문장을 두 줄까지 보이고 `되돌릴 수 없어요.`를 붙인다
- 입력 오류: `문장을 입력해주세요.` · `1,000자까지 쓸 수 있어요.` · `쪽을 입력해주세요.` ·
  `숫자만 입력해주세요.` · `총 <총 쪽수>쪽을 넘을 수 없어요.`

## 테스트할 동작

- 공백만 있는 문장을 막는다. 1,000자는 통과하고 1,001자는 막는다.
- 빈 쪽, 소수, 음수, 총 쪽수를 넘는 쪽을 막는다. 총 쪽수와 같으면 통과하고, 모르면 상한이 없다.
- 새 폼의 쪽은 현재 쪽수로 채워지고, 아직 읽지 않은 책이면 비어 있다.
- ` 문장\n둘째 줄 `을 저장하면 앞뒤 공백만 지워진다.
- 수정 요청에는 `page`와 `content`만 있다.
- 작성·수정·삭제 뒤 그 책의 목록만 갱신되고, 실패하면 그대로다.
- 저장과 삭제를 연달아 눌러도 요청은 한 번이다. 저장에 실패하면 입력값이 남는다.
- 서버가 준 순서 그대로 보인다.

## 고칠 수 있는 파일

이 목록 밖은 고치지 않는다. 필요하면 멈추고 "공용 변경 요청"에 적는다.

- `src/entities/quote/**`
- `src/features/save-quote/**` · `src/features/delete-quote/**`

## 준비

- `npm ci && npx next typegen`
- 개발 서버를 띄우지 않는다. `.env.local`이 없고, 다른 포트는 백엔드가 막을 수 있다.
- 자기 브랜치에만 커밋하고 push하지 않는다.

## 완료 기준

- [x] `npm run check` 통과
- [x] 위 "테스트할 동작"마다 대응하는 테스트가 있다
- [ ] (지휘 세션) 실제 백엔드에서 추가·수정·삭제가 되고 쪽 순서로 보인다

## 보고 양식

- 만든 것과 고친 것
- 검사 결과(실패했으면 출력 그대로)
- 공용 변경 요청
- 규칙이 애매해서 스스로 정한 것
