# 작업 지시서: 내 계정

> 지휘 세션이 쓰고 작업자는 고치지 않는다. 시작하기 전에 `docs/feature-recipe.md`를 읽는다.
> 지시서 본보기는 `docs/briefs/reading-goal.md`, 코드 본보기는 `features/save-reading-log`와
> `features/delete-reading-log`다.

## 결과

내 이름·생년월일·성별을 고치고, 계정을 삭제할 수 있다. 화면 연결(설정 화면과 라우트)은 지휘 세션이 따로 한다.

## 만들 것

- `entities/user`(수정) — 회원가입과 프로필 수정이 함께 쓰는 입력칸 스키마(이름·생년월일·성별)
- `features/register`(수정) — 위 스키마를 가져다 쓴다. 회원가입은 지금처럼 생년월일이 필수다
- `features/update-profile` — 프로필 수정 폼
- `features/delete-account` — 계정 삭제 확인 창

이메일과 비밀번호 변경은 만들지 않는다. 편집하는 필드가 달라 별도 슬라이스이고, 비밀번호 변경은
명세에 현재 비밀번호 확인이 없어 백엔드와 먼저 정해야 한다.

## 공개 이름

```ts
// entities/user/model/user.schema.ts — `@/entities/user`로 재노출
export const userNameSchema: z.ZodType<string>            // 앞뒤 공백을 지운 값을 돌려준다
export const userBirthdaySchema: z.ZodType<Date>
export const userGenderSchema: z.ZodType<Gender.MALE | Gender.FEMALE>

// features/update-profile/model/update-profile.schema.ts
export interface UpdateProfileInput {
  name: string;
  birthday: Date | null;
  gender: Gender.MALE | Gender.FEMALE | null;
}
/** 처음 값이 있던 칸을 비우지 못하게 하려고 처음 값을 받는다. */
export function createUpdateProfileSchema(initial: UpdateProfileInput): z.ZodType<UpdateProfileInput>

// features/update-profile/lib/to-form-input.ts
export function toFormInput(user: User): UpdateProfileInput

// features/update-profile/lib/to-update-profile-request.ts
/** 처음 값과 달라진 칸만 담는다. 바뀐 것이 없으면 `{}`다. */
export function toUpdateProfileRequest(
  input: UpdateProfileInput,
  initial: UpdateProfileInput,
): RequestUpdateProfileDTO

// features/update-profile/api/update-profile.dto.ts
export interface RequestUpdateProfileDTO {
  name?: string;
  /** yyyy-MM-dd */
  birthday?: string;
  gender?: "MALE" | "FEMALE";
}

// features/update-profile/hooks/useUpdateProfile.ts
export function useUpdateProfile(): UseMutationResult<
  UserDTO, APIError, { id: number; payload: RequestUpdateProfileDTO }
>

// features/delete-account/hooks/useDeleteAccount.ts
/** 변수는 유저 ID다. */
export function useDeleteAccount(): UseMutationResult<UserDTO, APIError, number>
```

`User`·`UserDTO`·`Gender`·`userQueryKeys`·`setAuthTransitionHandlers`는 이미 `@/entities/user`에 있다.

## 계약

- `PATCH /api/user/{id}`(`UpdateUserDto`) → `UserResponseDto`. 모든 필드가 선택이다. 경로는 `API_ENDPOINTS.USER.BY_ID`
- `DELETE /api/user/{id}` → 삭제된 `UserResponseDto`
- `birthday`·`gender`는 `null`을 받지 않는다. **한 번 입력한 생년월일과 성별은 지울 수 없다.**
- 이름의 길이 제한은 명세에 없다. 회원가입과 같이 앞뒤 공백을 뺀 2자 이상만 받는다. 상한은 두지 않는다.
- 생년월일은 회원가입과 같이 오늘보다 이전 날짜만 받고 `yyyy-MM-dd`로 보낸다.

## 서버 동작

- 본인이 아니면 403이다.
- 탈퇴하면 서재와 딸린 데이터(독서 기록·독서 노트·인용구·태그 연결), 독서 목표가 함께 삭제되고,
  응답이 access/refresh 쿠키를 지운다.

## 캐시 영향

| 동작 | 갱신할 키 |
|---|---|
| 프로필 저장 | `userQueryKeys.me.queryKey` 무효화 |
| 계정 삭제 | 훅은 캐시를 건드리지 않고 성공하면 `notifyLoggedOut()`을 부른다. 캐시 비우기와 로그인 화면 이동은 `auth-provider`가 한다 |

## 폼에서 주의할 것

- 처음 값은 `toFormInput(user)`로 만든다. 이름이 `null`이면 `""`, 성별이 `UNKNOWN`이면 `null`이다.
- 바꾼 것이 없으면(요청이 `{}`) 요청하지 않고 `onSaved`를 부른다.
- 성별은 Radio 두 개(남성·여성)다. 처음 값이 `null`이면 아무것도 고르지 않은 채로 둔다.
  DESIGN.md는 "선택 안 함"을 넣으라고 하지만, 계약상 고른 성별을 되돌릴 수 없어 넣지 않는다.
- 생년월일은 `InputDatepicker`이고 비울 수 있는 값이라 `Controller`에 `null`로 넣는다.
- 삭제 확인 창은 서재의 책 수를 `bookCount: number | null` prop으로 받는다. 조회는 호출부가 한다.

## 문구

- 폼 제목: `프로필` / 버튼: `저장`(저장 중에는 `저장 중…`)
- 라벨: `이름` · `생년월일`(선택) · `성별`(선택). 성별 설명: `다른 사람에게 보이지 않아요.`
- 이름 빈 값: `이름을 입력해주세요.` / 1자: `이름은 2자 이상 입력해주세요.`
- 생년월일이 오늘이거나 이후: `생년월일은 오늘보다 이전 날짜로 골라주세요.`
- 처음 값이 있던 생년월일을 비움: `생년월일은 지울 수 없어요. 다른 날짜를 골라주세요.`
- 처음 값이 있던 성별을 비움: `성별은 지울 수 없어요.`
- 회원가입도 위 이름·생년월일 문구로 바뀐다. 생년월일 필수 문구(`생년월일을 입력해주세요.`)는 회원가입 스키마에 남긴다.
- 삭제 창 제목: `계정을 삭제할까요?`
- 삭제 설명: 책이 1권 이상이면 `서재의 책 {n}권과 독서 기록·독서 노트·인용구·태그, 독서 목표가 함께 삭제돼요. 되돌릴 수 없어요.`
  0권이면 `서재에 담은 책은 없어요. 독서 목표가 있다면 함께 삭제되고, 되돌릴 수 없어요.`
  `null`이면 `서재의 책과 독서 기록, 독서 목표가 모두 함께 삭제돼요. 되돌릴 수 없어요.`
- 삭제 버튼: `취소` · `계정 삭제`(삭제 중에는 `삭제 중…`)

## 테스트할 동작

### test-writer 몫 (구현 전에 쓴다)

- `userNameSchema`: `""`는 `이름을 입력해주세요.`로, `"가"`와 `"  가  "`는 `이름은 2자 이상 입력해주세요.`로 막는다.
  `"가나"`는 통과하고, `"  홍길동 "`은 `"홍길동"`이 된다.
- `userBirthdaySchema`: 오늘과 내일은 막고 어제는 통과한다(`Asia/Seoul` 기준).
- `userGenderSchema`: `MALE`·`FEMALE`은 통과하고 `UNKNOWN`은 막는다.
- `toFormInput`: 이름 `null` → `""`, 성별 `UNKNOWN` → `null`, 생년월일과 이름은 그대로다.
- `createUpdateProfileSchema`: 처음 생년월일이 있었는데 `null`이면 막고, 처음부터 `null`이면 통과한다.
  성별도 같다. 각각 위 "지울 수 없어요" 문구다.
- `toUpdateProfileRequest`:
  - 이름만 바꾸면 `{ name }`만 담는다.
  - 앞뒤 공백을 지운 이름이 처음 값과 같으면 담지 않는다.
  - `1995-05-01` 0시(서울)는 `"1995-05-01"`이 된다. 같은 날의 다른 시각이면 바뀌지 않은 것으로 본다.
  - 바뀐 것이 없으면 `{}`다.
- `useUpdateProfile`: `apiClient.patch`를 `/api/user/7`과 페이로드로 부른다. 성공하면 `userQueryKeys.me`만
  무효화되고 관계없는 키(예: `myBookQueryKeys.list({})`)는 그대로다. 실패하면 아무 키도 무효화되지 않는다.
- `useDeleteAccount`: `apiClient.delete`를 `/api/user/7`로 부른다. 성공하면 `setAuthTransitionHandlers`로 등록한
  `onLoggedOut`이 한 번 불리고, 실패하면 불리지 않는다.

### 구현 작업자 몫

- 바꾸지 않고 저장하면 요청 없이 `onSaved`가 불린다.
- 저장과 삭제를 연달아 눌러도 요청은 한 번이다.
- 서버 오류는 `error.userMessage`가 폼 하단에 보이고 입력값이 남는다. 삭제 실패면 창이 열린 채 남는다.
- 삭제 설명이 `bookCount`(3 · 0 · `null`)에 따라 위 문구로 바뀐다.
- 저장·삭제 중에는 ESC로 닫히지 않는다.

## 고칠 수 있는 파일

`test-writer`를 먼저 돌린다.

- 테스트 작성자: `src/entities/user/model/user.schema.test.ts` ·
  `src/features/update-profile/{model,lib,hooks}/*.test.ts(x)` ·
  `src/features/delete-account/hooks/*.test.ts(x)`. 훅 테스트는 jsdom이 필요해 `*.test.tsx`다
- 구현 작업자: `src/entities/user/**` · `src/features/register/model/**` · `src/features/update-profile/**` ·
  `src/features/delete-account/**` (UI 테스트 포함). 테스트 작성자가 쓴 테스트는 **읽기만** 한다.
  테스트가 지시서와 다르다고 판단되면 고치지 말고 보고한다.

## 준비

- `npm ci && npx next typegen`
- 개발 서버를 띄우지 않는다. `.env.local`이 없고, 다른 포트는 백엔드가 막을 수 있다.
- 자기 브랜치에만 커밋하고 push하지 않는다.

## 완료 기준

- [ ] `npm run check` 통과
- [ ] 테스트 작성자가 쓴 테스트 파일이 바뀌지 않았다
- [ ] 위 "구현 작업자 몫"마다 대응하는 테스트가 있다

## 보고 양식

- 만든 것과 고친 것
- 검사 결과(실패했으면 출력 그대로)
- 공용 변경 요청
- 규칙이 애매해서 스스로 정한 것
