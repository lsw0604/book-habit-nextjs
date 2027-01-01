# BE 엔드포인트 → FSD 슬라이스 매핑

`architecture.md`의 판정 절차를 명세(`docs/contracts/openapi.json`)의
**47개 오퍼레이션**에 기계적으로 적용한 결과다. 규칙이 원본이고 이 표는 파생물이므로,
둘이 어긋나면 규칙이 이긴다. 부수 효과와 오류 조건은 `docs/api-spec.md`가 담당한다.

> 검증 기준: 2027-01-01 / `npm run contract:pull`

**판정 규칙** (CQRS — HTTP 메소드만 본다)
1. `POST` `PUT` `PATCH` `DELETE` → `features`
2. 모든 `GET` → `entities` (자유 텍스트 검색 포함)

조회 조건을 입력받는 UI(검색창·필터)는 엔드포인트가 아니라 이 표의 대상이 아니다 —
`widgets`가 소유한다(`architecture.md` 규칙 1).

결과: features **25** / entities **19** (+ 판정 대상이 아닌 3개 — 카카오 OAuth 2개와
`GET /api/health`. 아래 예외 참조).

**위치 열 읽는 법**: **굵게** 쓴 슬라이스는 `src/`에 실제로 있는 폴더명이다. 나머지는
아직 없는 슬라이스의 예정 이름이다. 실제 폴더가 규칙과 다른 레이어에 있으면 ⚠️로 표시한다.

---

## Auth

| 메소드 | 경로 | 규칙 | 위치 |
|---|---|---|---|
| POST | `/api/auth/signup` | 1 | **`features/register`** |
| POST | `/api/auth/login` | 1 | **`features/login`** |
| GET | `/api/auth/kakao` | — | **`features/login`** — `<a>` 링크만(아래 예외 참조) |
| GET | `/api/auth/kakao/callback` | — | FE에서 호출하지 않음(아래 예외 참조) |
| POST | `/api/auth/logout` | 1 | **`features/logout`** |
| POST | `/api/auth/refresh` | 1 | **`shared/api`** (아래 예외 참조) |
| GET | `/api/auth/me` | 2 | **`entities/user`** |

## User

| 메소드 | 경로 | 규칙 | 위치 |
|---|---|---|---|
| GET | `/api/user/{id}` | 2 | `entities/user` — 본인 ID만(403) |
| PATCH | `/api/user/{id}` | 1 | **`features/update-profile`** |
| DELETE | `/api/user/{id}` | 1 | **`features/delete-account`** |

유저 목록·생성 경로는 없다(아래 "닫힘" 참조). 내 정보 조회는 `GET /api/auth/me`를 쓴다
(ID를 모르는 상태에서도 되므로).

## Book

| 메소드 | 경로 | 규칙 | 위치 |
|---|---|---|---|
| GET | `/api/books?query=&sort=&page=&size=&target=` | 2 | `entities/book` — ⚠️ 현재 코드는 **`features/search-book`**(이전 예정). 결과는 Book 레코드가 아닌 일회성 후보이고, `isbn`이 `null`이면 서재에 담을 수 없다. 검색창은 `widgets/book-search` |
| GET | `/api/books/detail/{isbn}` | 2 | **`entities/book`** — DB에 없으면 외부 API로 조회만 하고 저장하지 않는다 |

## MyBook

| 메소드 | 경로 | 규칙 | 위치 |
|---|---|---|---|
| GET | `/api/my-book?status=&minRating=&order=&page=&limit=` | 2 | **`entities/my-book`** — `status`에 `ALL` 포함 |
| GET | `/api/my-book/by-isbn/{isbn}` | 2 | **`entities/my-book`** — 미등록이면 404가 아니라 `data: null` |
| GET | `/api/my-book/{id}` | 2 | **`entities/my-book`** |
| POST | `/api/my-book` | 1 | **`features/add-my-book`** |
| PATCH | `/api/my-book/{id}` | 1 | **`features/update-my-book`** — 상태 전환·평점·진행 페이지·총 페이지 |
| DELETE | `/api/my-book/{id}` | 1 | **`features/delete-my-book`** |

## ReadingLog

| 메소드 | 경로 | 규칙 | 위치 |
|---|---|---|---|
| GET | `/api/reading-log?myBookId=&from=&to=&page=&limit=` | 2 | **`entities/reading-log`** |
| GET | `/api/reading-log/{id}` | 2 | **`entities/reading-log`** |
| POST | `/api/reading-log` | 1 | **`features/save-reading-log`** |
| PATCH | `/api/reading-log/{id}` | 1 | **`features/save-reading-log`** |
| DELETE | `/api/reading-log/{id}` | 1 | **`features/delete-reading-log`** |

## BookNote

| 메소드 | 경로 | 규칙 | 위치 |
|---|---|---|---|
| GET | `/api/book-note/templates` | 2 | `entities/book-note` — 비로그인 가능. 섹션 문구의 단일 출처라 FE에 하드코딩하지 않는다 |
| GET | `/api/book-note/by-my-book/{myBookId}` | 2 | `entities/book-note` — 미작성이면 `data: null` |
| PUT | `/api/book-note/by-my-book/{myBookId}` | 1 | `features/save-book-note` — 없으면 생성, 있으면 교체(upsert) |
| DELETE | `/api/book-note/by-my-book/{myBookId}` | 1 | `features/delete-book-note` |
| GET | `/api/book-note/custom-templates` | 2 | **`entities/book-note`** — 내 기록법. 기본 템플릿과 달리 로그인이 필요하다 |
| POST | `/api/book-note/custom-templates` | 1 | **`features/save-book-note-template`** |
| PUT | `/api/book-note/custom-templates/{id}` | 1 | **`features/save-book-note-template`** — 전체 교체. 보내지 않은 섹션은 빠진다 |
| DELETE | `/api/book-note/custom-templates/{id}` | 1 | **`features/delete-book-note-template`** |

## Quote

| 메소드 | 경로 | 규칙 | 위치 |
|---|---|---|---|
| GET | `/api/quote?myBookId=&readingLogId=` | 2 | `entities/quote` — `myBookId` **필수**, `readingLogId`로 좁힌다 |
| GET | `/api/quote/{id}` | 2 | `entities/quote` |
| POST | `/api/quote` | 1 | `features/save-quote` |
| PATCH | `/api/quote/{id}` | 1 | `features/save-quote` — `readingLogId: null`이면 독서 기록 연결 해제 |
| DELETE | `/api/quote/{id}` | 1 | `features/delete-quote` |

## Tag / PublicTag / MyBookTag

| 메소드 | 경로 | 규칙 | 위치 |
|---|---|---|---|
| GET | `/api/tag?query=&limit=` | 2 | `entities/tag` — `query` 선택(생략하면 전체 목록). 초성 매칭 |
| GET | `/api/public-tag?isbn=&limit=` | 2 | **`entities/public-tag`** — 인기 태그 집계(비로그인 가능) |
| GET | `/api/my-book-tag?myBookId=` | 2 | **`entities/my-book-tag`** |
| POST | `/api/my-book-tag` | 1 | `features/manage-my-book-tag` — 없는 태그 값이면 자동 생성 |
| DELETE | `/api/my-book-tag/{id}` | 1 | `features/manage-my-book-tag` — 연결만 끊고 Tag는 남긴다 |

## ReadingGoal

| 메소드 | 경로 | 규칙 | 위치 |
|---|---|---|---|
| GET | `/api/reading-goal?year=&month=` | 2 | **`entities/reading-goal`** |
| GET | `/api/reading-goal/{id}` | 2 | **`entities/reading-goal`** |
| POST | `/api/reading-goal` | 1 | **`features/create-reading-goal`** |
| PATCH | `/api/reading-goal/{id}` | 1 | `features/update-reading-goal` |
| DELETE | `/api/reading-goal/{id}` | 1 | `features/delete-reading-goal` |

## Health

| 메소드 | 경로 | 규칙 | 위치 |
|---|---|---|---|
| GET | `/api/health` | — | FE에서 호출하지 않음 — 인프라 프로브 전용 |

---

## 예외와 판단이 필요한 지점

**`GET /api/auth/kakao`·`GET /api/auth/kakao/callback`는 API 클라이언트로 호출하지 않는다.**
백엔드가 인가 URL 빌드·state 쿠키 발급·code 교환·세션 쿠키 발급을 전부 소유하고
브라우저 302 리다이렉트로 왕복한다. FE는 `/api/auth/kakao`로 향하는 `<a>` 링크
하나만 `features/login/ui/kakao-login-button.tsx`에 둔다 — `axios`/TanStack Query를
거치지 않는 순수 네비게이션이라 `api/`·`model/` 세그먼트가 필요 없고, 판정 규칙(1~2)도
애초에 적용 대상이 아니다. 콜백 경로는 카카오→백엔드 간에만 오가고 FE 코드가 직접
참조하지 않는다.

**`POST /api/auth/refresh`는 `shared/api`에 있다.** 규칙 1대로면 feature지만, 401을 받은
인터셉터가 스스로 호출해야 하고 `shared`는 `features`를 import할 수 없다. 인프라 계층의
자기 완결적 동작으로 본다. 이 예외는 여기 하나뿐이다.

**`entities/auth`를 만들지 않는다.** `GET /auth/me`가 반환하는 것은
`AuthUserResponseDto = { user: UserResponseDto }`로 결국 유저 도메인 데이터고,
`GET /user/{id}`와 같은 타입을 공유한다. `entities/auth`와 `entities/user`가
따로 생기면 `UserResponseDto`가 어디 사는지 애매해진다. "auth"는 데이터가 아니라
행위이므로 features 쪽 이름으로만 쓴다.

**검색 입력 UI의 위치는 "입력의 끝이 쓰기냐"로 가른다.** 조회 함수와 queryKey는 규칙 2에
따라 `/api/tag`든 `/api/books`든 entities에 있다. 갈리는 건 입력 UI뿐이다.
- 태그 자동완성은 **태그 추가(쓰기)를 위한 입력**이라 `features/manage-my-book-tag`가 소유하고
  `entities/tag`의 조회 훅을 쓴다. queryKey가 entities에 있어야 태그 생성 후 교차 무효화가
  `architecture.md` 규칙 3을 어기지 않는다.
- 도서 검색창은 **보이는 결과만 바꾸는 입력**이라 `widgets/book-search`가 소유한다.

**슬라이스 분할 기준은 HTTP 메소드가 아니라 사용자 시나리오다.** 하나의 UI가 생성과
삭제를 겸하면 한 슬라이스로 묶는다(`manage-my-book-tag` — 태그 칩 입력과 칩의 ×가 한 UI).
화면이나 동작이 나뉘면 슬라이스도 나눈다(`add-my-book` / `update-my-book` / `delete-my-book`).

**`by-my-book/{myBookId}` 경로의 식별자는 상위 `MyBook`의 ID다.** `book-note`는 MyBook당
최대 1개라 자기 PK 경로가 없고, 조회·저장·삭제가 전부 `myBookId`를 키로 쓴다.
`my-book/by-isbn`처럼 "없으면 404가 아니라 `data: null`"이다.

**✅ 닫힘: `POST /api/user`와 `POST /api/auth/signup`의 관계.** 같은 `CreateUserDto`로
유저를 만드는 중복 경로였고, `POST /api/user`만 세션 쿠키를 발급하지 않았다. 가입 전에는
토큰이 없어 가드도 걸 수 없는 자리라 **BE에서 제거**했다. 가입은 `features/register`
하나가 소유하고 `features/user-create`는 만들지 않는다.

**✅ 닫힘: `GET /api/user`(전체 목록)도 제거됐다.** 남의 이메일·생년월일·성별을 보는 화면이
제품에 없는데 가드조차 없었다. 관리자 기능이 생기면 그때 별도 경로로 만든다.

**✅ 닫힘: 리뷰 계열 17개 오퍼레이션이 BE에서 사라졌다.** `my-book-review`(8개),
`review-like`(2개), `review-comment`(5개), `public-review`(2개)가 명세에서 빠지고 그 자리에
`book-note`(템플릿 기반 독서 노트)가 생겼다. FE도 `entities/my-book-review` 슬라이스와
리뷰 경로 상수를 **삭제**했다. 리뷰를 옮겨 오지 않고 `entities/book-note`를 새로 만든다.
MyBook의 `_count.review`도 명세에서 빠져 FE 모델의 `counts.review`까지 함께 지웠다.

---

## 갱신 방법

BE 명세가 바뀌면 규칙을 다시 적용해 이 표를 갱신한다. 판정은 메소드 하나만 본다 —
`GET`이면 entities, 나머지는 features. 파라미터가 자유 텍스트인지 필수인지는 보지 않는다
(예전 규칙은 이걸 봤고, 그래서 `/api/books`와 `/api/tag`가 서로 다른 레이어로 갈렸다).
표의 행은 명세의 `paths`와 1:1이어야 한다 — 갱신 후 아래 명령을 다시 돌려 차이가 없는지 본다.

```bash
npm run contract:pull   # 백엔드가 켜져 있어야 한다. 명세를 저장하고 표와의 차이를 출력한다
```
