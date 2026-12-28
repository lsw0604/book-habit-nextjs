# 작업 지시서: 태그

> 지휘 세션이 쓰고 작업자는 고치지 않는다. 시작하기 전에 `docs/feature-recipe.md`를 읽는다.
> 지시서 본보기는 `docs/briefs/reading-log.md`, 코드 본보기는 `features/save-reading-log`와
> `features/delete-reading-log`다.

## 결과

서재의 책에 태그를 추천받아 붙이고 뗄 수 있다. 데모 화면(`/demo/my-book-tag`)에서 실제 API로 확인한다.

## 만들 것

- `entities/tag` — 태그 검색 조회. queryKey 팩토리 이름은 `tagQueryKeys`, 목록 키는 `list(params)`다
- `features/manage-my-book-tag` — 추가 입력과 제거 버튼. 공개 컴포넌트는
  `ManageMyBookTag({ myBookId, tags })` 하나이고, 안에서 `MyBookTagList`의 `renderActions`에 제거 버튼을 넣는다
- `views/my-book-tag-demo-view.tsx`(수정) — 2번(제거 슬롯) 구역을 실제 API로 바꾼다. `entities/my-book`의
  목록 조회로 얻은 서재의 첫 책을 쓰고, 책 제목을 함께 보인다. 로그인하지 않았거나 조회에 실패했거나
  서재가 비었으면 `EmptyState`를 보인다. 실제 데이터가 바뀐다는 안내를 구역 설명에 적는다.
  나머지 구역의 더미 데이터는 그대로 둔다

## 계약

- `GET /api/tag?query=&limit=` → `TagResponseDto[]`. `limit` 기본값은 10이다
- `POST /api/my-book-tag`(`CreateMyBookTagDto`) → `MyBookTagResponseDto`. `tagValue`는 1~30자
- `DELETE /api/my-book-tag/{id}`: `id`는 태그가 아니라 **연결**의 ID(`MyBookTag.id`)다. 응답 데이터가 없다

## 서버 동작

- 검색은 완성형(`자기계발`)과 초성(`ㅈㄱㄱㅂ`)을 모두 찾는다. 검색어를 생략하면 전체 목록을 준다.
- 없는 태그 값이면 태그를 새로 만들어 붙인다. 이미 붙은 태그면 409다.
- 떼면 연결만 지워지고 태그 자체는 남는다.

## 캐시 영향

| 동작 | 갱신할 키 |
|---|---|
| 추가 | `myBookTagQueryKeys.list(myBookId)` · `tagQueryKeys.list._def` · `publicTagQueryKeys.list._def` 무효화 |
| 제거 | `myBookTagQueryKeys.list(myBookId)` · `publicTagQueryKeys.list._def` 무효화 |

제거 응답에는 `myBookId`가 없으므로 요청 변수로 `{ id, myBookId }`를 받는다.

## 입력에서 주의할 것

- 앞뒤 공백을 지운 값으로 검사하고 검색하고 저장한다.
- 검색어가 비면 조회하지 않는다. 입력이 300ms 멈춘 뒤에 조회하며 `usehooks-ts`의 `useDebounceValue`를 쓴다.
- 추천은 입력칸 아래에 버튼 목록으로 보인다. 누르면 그 태그를 바로 붙인다. 이미 붙인 태그는 추천에서 뺀다.
- 추천 조회가 실패해도 직접 입력해 붙일 수 있어야 한다. 추천만 조용히 사라진다.
- 한글을 조합하는 중에 누른 Enter로 제출하지 않는다(`nativeEvent.isComposing`).
- 붙이는 데 성공하면 입력칸을 비운다. 실패하면 입력값을 남긴다.

## 화면

- 알약형 배지를 쓰지 않는다. 지금 `MyBookTagList`의 글자 표현을 유지한다.
- 다시 붙일 수 있으므로 제거 확인 창은 두지 않는다. 제거에 실패하면 목록 아래에 오류를 보인다.

## 문구

- 입력칸 라벨: `태그 추가` · 버튼: `추가`(저장 중에는 `추가 중…`)
- 제거 버튼의 읽는 이름: `<태그 값> 태그 제거`
- 409: `이미 붙인 태그예요.`

## 테스트할 동작

- ` 심리학 `을 입력하면 `심리학`을 보낸다. 공백만 있으면 막는다. 30자는 통과하고 31자는 막는다.
- 검색어가 비면 조회 요청이 없다. 입력이 멈추기 전에도 요청이 없다.
- 추천에 이미 붙인 태그가 없고, 추천을 누르면 그 값으로 요청한다.
- 조합 중 Enter는 요청하지 않는다.
- 409면 정한 문구가 보이고 입력값이 남는다.
- 추가·제거 뒤 위 표의 키가 모두 갱신되고, 실패하면 그대로다. 제거는 연결의 ID로 요청한다.
- 추가와 제거를 연달아 눌러도 요청은 한 번이다.

## 고칠 수 있는 파일

이 목록 밖은 고치지 않는다. 필요하면 멈추고 "공용 변경 요청"에 적는다.

- `src/entities/tag/**` · `src/entities/my-book-tag/**`
- `src/features/manage-my-book-tag/**`
- `src/views/my-book-tag-demo-view.tsx`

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
