# 작업 지시서: 독서 목표

> 지휘 세션이 쓰고 작업자는 고치지 않는다. 시작하기 전에 `docs/feature-recipe.md`를 읽는다.
> 지시서 본보기는 `docs/briefs/reading-log.md`, 코드 본보기는 `features/save-reading-log`와
> `features/delete-reading-log`다.

## 결과

독서 목표를 만들고, 목표 값을 고치고, 지울 수 있다. 데모 화면(`/demo/reading-goal`)에서 실제 API로 확인한다.

## 만들 것

- `features/update-reading-goal` — 목표 값 수정 폼. `Dialog` 안에 넣어 쓴다
- `features/delete-reading-goal` — 삭제 확인 창
- `features/create-reading-goal`(수정) — 폼이 저장 요청을 직접 호출하고 결과를 `onSaved`로 알린다.
  지금의 `onSubmit` prop은 없앤다
- `entities/reading-goal`(수정) — 입력 단위 표기와 시간↔분 변환을 이곳에 두고 두 폼이 함께 쓴다
- `views/reading-goal-demo-view.tsx`(수정) — 1번(전체 목표)과 2번(입력 폼) 구역을 실제 API로 바꾼다.
  수정·삭제 버튼도 연결한다. 로그인하지 않았거나 조회에 실패하면 `EmptyState`를 보인다.
  실제 데이터가 바뀐다는 안내를 구역 설명에 적는다. 나머지 구역의 더미 데이터는 그대로 둔다

## 계약

- `POST /api/reading-goal`(`CreateReadingGoalDto`) → `ReadingGoalResponseDto`
- `PATCH /api/reading-goal/{id}`(`UpdateReadingGoalDto`): `{ targetValue }`만 받는다. 1 이상의 정수
- `DELETE /api/reading-goal/{id}`: 응답 데이터가 없다

## 서버 동작

- 연도·월·지표가 목표의 정체성이라 수정할 수 없다. 바꾸려면 지우고 다시 만든다.
- 같은 연도·월·지표의 목표를 또 만들면 409다.

## 캐시 영향

| 동작 | 갱신할 키 |
|---|---|
| 공통 | `readingGoalQueryKeys.list._def` 무효화 |
| 수정 | `readingGoalQueryKeys.detail(id)`를 응답으로 교체 |
| 삭제 | `readingGoalQueryKeys.detail(id)` 제거 |

## 폼에서 주의할 것

- `MINUTES`는 시간으로 입력받아 60을 곱해 보낸다. 수정 폼의 초기값은 60으로 나눠 반올림하되 최소 1이다.
- 값을 바꾸지 않고 저장하면 요청하지 않고 `onSaved`를 부른다. 90분 목표를 열었다가 그대로 저장했을 때
  120분으로 바뀌지 않게 하기 위해서다.

## 문구

- 창 제목: `목표 수정` / `이 목표를 삭제할까요?`
- 삭제 설명에는 어떤 목표인지(기간·지표·목표 값)와 되돌릴 수 없다는 사실을 싣는다
- 버튼: `목표 만들기` · `저장`(둘 다 저장 중에는 `저장 중…`) · `삭제`(`삭제 중…`) · `취소`
- 409: `이미 등록한 목표예요.`

## 테스트할 동작

- 10시간을 입력하면 600을 보내고, 600분 목표를 열면 10이 보인다. 권과 쪽은 그대로다.
- 빈 값, 0, 소수, 음수를 제출 전에 막는다. 1은 통과한다.
- 90분 목표를 열어 그대로 저장하면 요청이 없다.
- 409면 정한 문구가 보이고 입력값이 남는다.
- 만들기·수정·삭제 뒤 위 표의 키가 모두 갱신되고, 실패하면 그대로다.
- 저장과 삭제를 연달아 눌러도 요청은 한 번이다.

## 고칠 수 있는 파일

이 목록 밖은 고치지 않는다. 필요하면 멈추고 "공용 변경 요청"에 적는다.

- `src/features/create-reading-goal/**` · `src/features/update-reading-goal/**` ·
  `src/features/delete-reading-goal/**`
- `src/entities/reading-goal/**`
- `src/views/reading-goal-demo-view.tsx`

## 준비

- 개발 서버를 띄우지 않는다. `.env.local`이 없고, 다른 포트는 백엔드가 막을 수 있다.
- 자기 브랜치에만 커밋하고 push하지 않는다.

## 완료 기준

- [ ] `npm run check` 통과
- [ ] 위 "테스트할 동작"마다 대응하는 테스트가 있다

## 보고 양식

- 만든 것과 고친 것
- 검사 결과(실패했으면 출력 그대로)
- 공용 변경 요청
- 규칙이 애매해서 스스로 정한 것
