# 작업 지시서: 독서 기록

> 첫 지시서이자 이후 지시서의 본보기다. 이 도메인은 지휘 세션이 화면 연결까지 혼자 만들었다.

## 결과

서재 상세(`/library/[id]`)에서 독서 기록을 추가·수정·삭제하고, 진행 쪽수가 바로 바뀌는 것을 본다.

## 만들 것

- `features/save-reading-log` — 작성·수정 폼
- `features/delete-reading-log` — 삭제 확인 창
- `entities/reading-log`(수정) — 모델에 `startTime`·`endTime`, 이어서 불러오는 `useFetchReadingLogPages`
- `entities/my-book`(수정) — 총 쪽수를 `myBook.totalPage ?? book.totalPage`로 계산
- 지휘 세션: `shared/ui/dialog.tsx`, `widgets/my-book-reading-logs`, `views/my-book-detail-view.tsx`

## 계약

`POST /api/reading-log` → `ReadingLogResponseDto`

| 필드 | 타입 | 제한 |
|---|---|---|
| `myBookId` | 정수 | 1 이상. 수정할 때는 보내지 않는다 |
| `startPage` | 정수 | 0 이상 |
| `endPage` | 정수 | `startPage` 이상, 총 쪽수 이하(총 쪽수를 알 때) |
| `startTime` · `endTime` | 일시(ISO) | `endTime`은 `startTime` 이상 |
| `date` | `YYYY-MM-DD` | 미래 날짜 거부 |
| `memo` | 문자열, 선택 | 500자 이하 |

- `PATCH /api/reading-log/{id}`: `myBookId`를 뺀 나머지가 모두 선택이다.
- `DELETE /api/reading-log/{id}`: 응답 데이터가 없다.
- `readingMinutes`는 서버가 계산한다. 보내면 거부된다.

## 서버 동작

- 생성: 책 상태가 `WANT_TO_READ`면 `CURRENTLY_READING`이 되고, 비어 있던 `startedAt`이 채워진다.
  기록을 지워도 둘 다 되돌아오지 않는다.
- 생성·수정·삭제: 가장 최근 기록 기준으로 `currentPage`와 `lastReadAt`이 다시 계산된다. 기록이
  없으면 0과 `null`이다. `lastReadAt`은 기록 날짜가 아니라 종료 시각이라, 자정을 넘긴 기록은 다음 날이다.
- 삭제: 연결된 인용구는 지워지지 않고 연결만 풀린다.

## 캐시 영향

| 동작 | 갱신할 키 |
|---|---|
| 공통 | `readingLogQueryKeys.list._def` · `readingLogQueryKeys.infiniteList._def` · `myBookQueryKeys.detail(myBookId)` · `myBookQueryKeys.byIsbn._def` · `myBookQueryKeys.list._def` 무효화 |
| 수정 | `readingLogQueryKeys.detail(id)`를 응답으로 교체 |
| 삭제 | `readingLogQueryKeys.detail(id)` 제거 |

삭제 응답에는 `myBookId`가 없으므로 요청 변수로 `{ id, myBookId }`를 받는다.

## 폼에서 주의할 것

- `InputTimepicker`는 오늘 날짜로 시각을 만든다. 요청을 만들 때 고른 날짜에 시·분을 붙인다.
- 종료가 시작보다 이르면 다음 날로 보고, 계산한 독서 시간을 입력칸 아래에 바로 보여준다.
- 메모를 비우면 빈 문자열을 보낸다. 필드를 빼면 기존 메모가 남는다.
- 시작 쪽의 기본값은 책의 `currentPage`다. 끝까지 읽은 책은 0에서 시작한다.

## 문구

- 창 제목: `독서 기록 추가` / `독서 기록 수정` / `이 기록을 삭제할까요?`
- 버튼: `저장`(저장 중에는 `저장 중…`) · `삭제`(`삭제 중…`) · `취소`

## 테스트할 동작

- 어제 날짜와 시각이 어제의 일시로 변환된다. 자정을 넘기면 종료만 다음 날이 된다.
- `endPage`가 시작보다 작거나 총 쪽수를 넘으면 막는다. 총 쪽수를 모르면 상한이 없다.
- 메모 500자는 통과하고 501자는 막는다.
- 생성·수정·삭제 뒤 위 표의 키가 모두 갱신되고, 실패하면 그대로다.
- 저장을 연달아 눌러도 요청은 한 번이다. 실패하면 입력값이 남는다.
- 날짜를 지우고 다시 입력할 수 있다.

## 고칠 수 있는 파일

- `src/features/save-reading-log/**` · `src/features/delete-reading-log/**`
- `src/entities/reading-log/**` · `src/entities/my-book/**`

## 완료 기준

- [x] `npm run check` 통과
- [x] 실제 백엔드에서 추가·수정·삭제가 되고 진행 쪽수가 다시 계산된다(2026-12-29 확인)
