# 작업 지시서: <도메인>

> 지휘 세션이 쓰고 작업자는 고치지 않는다. 시작하기 전에 `docs/feature-recipe.md`를 읽는다.
> 본보기: `docs/briefs/reading-log.md`

## 결과

사용자가 할 수 있게 되는 일을 한두 문장으로 적는다.

## 만들 것

슬라이스와 파일 목록. 이미 있는 것은 "수정"으로 표시한다.

## 공개 이름

테스트가 import할 이름과 시그니처. 테스트 작성자(`test-writer`)는 구현을 보지 않으므로 여기 적힌 것만
쓸 수 있고, 구현 작업자는 이 이름을 바꾸지 않는다. 파일 이름은 `feature-recipe.md` §2를 따른다.

```ts
// model/<슬라이스>.schema.ts
export const <폼>Schema: z.ZodType<...>
// lib/to-<동작>-<도메인>-request.ts
export function to<동작><도메인>Request(input: ...): Request<동작><도메인>DTO
// hooks/use<동작><도메인>.ts
export function use<동작><도메인>(): UseMutationResult<..., APIError, ...>
```

## 계약

`docs/contracts/openapi.json`의 경로와 스키마 이름, 입력 제한. 명세에 없는
제한만 여기에 따로 적는다.

## 서버 동작

응답에 드러나지 않는 부수 효과.

## 캐시 영향

| 동작 | 갱신할 키 |
|---|---|

## 문구

오류, 버튼, 확인 창처럼 정해진 문구.

## 테스트할 동작

구현을 보기 전에 적는다. 구현을 그대로 옮긴 테스트가 되지 않게 하기 위해서다.
`test-writer`가 이 문장을 그대로 테스트로 옮기므로 "검증한다" 대신 값을 적는다
(예: "메모 500자는 통과하고 501자는 막는다").

## 고칠 수 있는 파일

이 목록 밖은 고치지 않는다. 필요하면 멈추고 "공용 변경 요청"에 적는다.
데모 화면을 맡기면 테스트 파일(`src/views/<도메인>-demo-view.test.tsx`)도 함께 적는다.

`test-writer`를 먼저 돌리면 두 칸으로 나눈다.

- 테스트 작성자: 스키마·요청 변환·뮤테이션 훅의 `*.test.ts(x)`
- 구현 작업자: 그 밖의 파일과 UI 테스트. 테스트 작성자가 쓴 테스트는 **읽기만** 한다.
  테스트가 지시서와 다르다고 판단되면 고치지 말고 보고한다.

아래는 어떤 지시서에도 넣지 않는다(지휘 세션만 고친다).

- `src/shared/**` · `src/app/**` · `src/widgets/**` · `src/views/**`(도메인의 데모 화면과 그 테스트 제외)
- `docs/**` · `DESIGN.md` · `AGENTS.md` · `CLAUDE.md`
- `package.json` · `package-lock.json` · `eslint.config.mjs` · `eslint.boundaries.mjs` ·
  `vitest.config.mts` · `scripts/**` · `test/**`

## 준비

- `npm ci && npx next typegen`
- 개발 서버를 띄우지 않는다. `.env.local`이 없고, 다른 포트는 백엔드가 막을 수 있다.
- 자기 브랜치에만 커밋하고 push하지 않는다.

## 완료 기준

- [ ] `npm run check` 통과
- [ ] (`test-writer`를 먼저 돌렸으면) 테스트 작성자가 쓴 테스트 파일이 바뀌지 않았다
- [ ] (도메인별 동작 기준)

## 보고 양식

- 만든 것과 고친 것
- 검사 결과(실패했으면 출력 그대로)
- 공용 변경 요청
- 규칙이 애매해서 스스로 정한 것
