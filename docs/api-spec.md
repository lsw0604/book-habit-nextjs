# BE API 보충 설명

NestJS 백엔드(`book-habit-nest`)의 계약 중 **명세만 봐서는 알 수 없는 것**(부수 효과, 오류 조건, 값 규칙)을 적는다.

- 경로·요청·응답 필드의 원본은 `docs/contracts/openapi.json`이다. 여기에 다시 적지 않는다.
- 레이어 배치(features/entities)는 `docs/api-mapping.md`가 담당한다.
- 검증 기준: 2026-12-29, 백엔드 `d63c8f8`의 코드와 대조했다. Swagger 점검 이력은 ③에 있다.

### 백엔드 서버를 띄우지 않고 명세를 뽑는 방법

보통은 백엔드를 켜고 `npm run contract:pull`을 쓴다. 서버를 띄우지 않고 문서만 뽑으려면 백엔드 레포에서 아래를 실행한다(MySQL은 필요 —
`NestFactory.create`가 `PrismaService.onModuleInit`에서 `$connect`한다).

```ts
// book-habit-nest/dump-swagger.ts
import { buildSwaggerDocument } from "./src/swagger";

const app = await NestFactory.create(AppModule, { logger: false });
app.setGlobalPrefix("api");
writeFileSync(
  "api-json.json",
  JSON.stringify(buildSwaggerDocument(app), null, 2),
);
```

`DocumentBuilder`를 여기서 새로 만들지 말고 **`src/swagger.ts`의 설정을 그대로
import한다** — 각자 만들면 `servers`·`securitySchemes`가 조용히 갈라져서, 뽑은 명세가
실제로 뜨는 서버와 달라진다.

```bash
npx ts-node --files -P tsconfig.json -r tsconfig-paths/register ./dump-swagger.ts
# --files가 없으면 src/types/express.d.ts(request.id)를 못 읽어 TS2339로 죽는다
```

---

## ① 공통 규약

| 항목       | 값                                                                                                                                                              |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Base URL   | `http://localhost:3000` (전역 prefix `api` — 모든 경로가 `/api/…`)                                                                                              |
| Swagger UI | `http://localhost:3000/api`                                                                                                                                     |
| 인증       | **httpOnly 쿠키** `access_token`(path `/`) + `refresh_token`(path `/api/auth`). Bearer 헤더는 쓰지 않는다 — 명세의 `securitySchemes`도 쿠키 2종으로 선언돼 있다 |
| CORS       | `CORS_ORIGINS` 화이트리스트 + `credentials: true` → FE는 `withCredentials` 필수                                                                                 |
| Rate limit | 전역 100 req/min. `signup`·`login`·`kakao`·`kakao/callback`만 5 req/min                                                                                         |
| 요청 검증  | 전역 `ValidationPipe({ whitelist, transform, forbidNonWhitelisted })` — **DTO에 없는 필드를 보내면 400**                                                        |
| 추적       | 모든 응답에 `X-Request-Id` 헤더                                                                                                                                 |

### 응답 봉투

성공·실패 모두 같은 모양이다(`ResponseDtoInterceptor` / `ResponseExceptionFilter`).

```jsonc
// 성공
{ "success": true,  "statusCode": 200, "message": "성공적으로 처리되었습니다", "data": { } }
// 페이로드 없는 성공 — data 키가 아예 없다
{ "success": true,  "statusCode": 200, "message": "성공적으로 처리되었습니다" }
// 실패 — timestamp·path는 없다
{ "success": false, "statusCode": 404, "message": "서재 항목을 찾을 수 없습니다." }
```

- `statusCode`는 HTTP 상태와 **같은 값**이다(인터셉터가 `res.statusCode`를 읽는다).
  따라서 `2xx`인데 `success: false`인 응답은 나오지 않는다.
- 검증 실패(400)는 여러 메시지가 `, `로 **이어진 하나의 문자열**로 온다.
- `message`는 기본값 `성공적으로 처리되었습니다`(201은 `성공적으로 생성되었습니다`)이고,
  `@ResponseMessage`로 덮어쓴 곳은 **`AuthController`뿐**이다. 즉 삭제·수정 성공 문구를
  BE 메시지에 기대면 안 된다 — 사용자에게 보일 문구는 FE가 갖는다.
- FE 대응 타입은 `src/shared/api/types/dto.ts`의 `ResponseDTO<T>` · `ResponseDTOVoid` · `ErrorDTO`.

### `data`가 없는 엔드포인트 8개

`DELETE` 6종(`my-book` · `reading-log` · `book-note` · `my-book-tag` · `quote` · `reading-goal`) +
`POST /api/auth/logout` + `POST /api/auth/refresh`.
**`DELETE /api/user/{id}`는 예외** — 삭제된 유저를 `data`로 돌려준다.

### 없을 때 404가 아니라 `data: null`인 조회 2개

- `GET /api/my-book/by-isbn/{isbn}` — 서재에 없는 책
- `GET /api/book-note/by-my-book/{myBookId}` — 노트를 안 썼거나 남의 서재 항목

"아직 없음"은 오류가 아니라 정상 답이다. 남의 것인지도 알려주지 않는다.

### 페이지네이션

목록 응답은 `{ meta, items }` 모양이다. 한 번에 받는 개수의 기본값과 상한은 이렇다.

| 엔드포인트 | 기본값 | 상한 |
| --- | --- | --- |
| `GET /api/my-book` | **2000** (개인 서재는 작아서 사실상 전량 수신 전제) | 2000 |
| `GET /api/reading-log` | 20 | 100 |
| `GET /api/books` | 10 (`size` 파라미터) | 50 |

`meta` 없이 배열만 오는 목록: `/api/tag` · `/api/public-tag` · `/api/my-book-tag` · `/api/quote` · `/api/reading-goal`.

### 값 규칙

- **ISBN**: 요청은 ISBN-10/13 + 하이픈 허용, 서버가 ISBN-13으로 정규화한다. 응답의 `isbn`은
  항상 ISBN-13이다. 내부 `Book.id`는 어떤 응답에도 노출되지 않는다.
- **`date`(독서 기록)**: 달력 날짜다. 요청 `'YYYY-MM-DD'` → 저장 **UTC 자정** → 응답은 date-time.
  기록은 미래 날짜를 거부하지만(시간대 차이를 고려해 UTC 기준 내일까지는 받는다), `from`/`to`
  조회 필터는 미래를 허용한다.
- **`readingMinutes`**: 서버가 `startTime`/`endTime`에서 계산한다. 요청으로 보내면 400이다.
- **진행률 분모**: `myBook.totalPage ?? myBook.book.totalPage`. "모름"은 `null`뿐이다(`0` 아님).

---

## ② 도메인별 부수 효과와 오류

오류 문구는 상태 코드별 원인을 구분하려고 적는다. 화면에 그대로 쓰지 않는다(`docs/feature-recipe.md` 4장).

### Auth

- `signup`·`login`·`kakao/callback`이 `access_token`·`refresh_token` 쿠키를 심는다.
  `refresh`는 `access_token`만 재발급한다.
- **카카오 왕복은 전부 BE 소유다.** FE는 `/api/auth/kakao`로 **페이지 이동**만 한다
  (axios/fetch 아님 — 302를 브라우저가 따라가야 한다). 실패하면 BE가
  `FRONTEND_URL/login?error=<code>`로 되돌려 보낸다: `invalid_state` ·
  `kakao_login_failed` · 또는 카카오가 준 에러 코드(동의 거부 등).
- 401 `이메일 또는 비밀번호가 일치하지 않습니다.` / 409 `이미 가입된 이메일입니다.`
- 쿠키가 유효해도 계정이 탈퇴했으면 401 `탈퇴했거나 존재하지 않는 계정입니다.`다.

### User

- **"내 계정"만 다룬다.** `{id}`가 본인이 아니면 **403**이다(404로 숨기지 않는다 — id가 연속
  정수라 숨겨도 존재 여부가 가려지지 않는다).
- **내 정보는 `GET /api/auth/me`를 쓴다.** ID를 모르는 상태에서도 되므로 FE의 기본 경로다.
- 400 `소셜 로그인 계정은 비밀번호를 설정할 수 없습니다.` / 409 `이미 가입된 이메일입니다.`
- 탈퇴하면 서재와 딸린 데이터, 독서 목표가 함께 삭제된다.

### Book

- **검색 결과는 일회성 후보 목록이고 `Book` 레코드가 아니다.** 두 세계를 잇는 값은 정규화된
  `isbn`뿐이며, `Book` 행은 **서재 등록 시점에만** 생성된다. `isbn`이 `null`이면 등록할 수 없다.
- `detail`은 조회만 한다. 서재에 등록된 책이면 `Book` 행을, 아니면 외부 조회 결과를 돌려준다.
- 외부 조회가 실패하면 502다. 404(책이 없음)와 구분해 다시 시도를 안내한다.
- `thumbnail`은 최대 120×174(목록용), `coverImage`는 원본(상세용, 크기 가변 → 2:3 컨테이너 +
  `object-fit`).

### MyBook

- 상태를 바꾸면 함께 바뀌는 값:
  - "읽고 싶음" → "읽는 중": `startedAt`이 비어 있으면 지금으로 채운다.
  - "읽었음"으로: `finishedAt`을 지금으로 바꾸고 `readCount`를 1 올린다.
  - 이전 상태로 되돌리면 `status`만 바뀐다. `startedAt`·`finishedAt`·`readCount`는 그대로 남고,
    지우는 API도 없다.
- `totalPage`는 **사용자 입력값**이고 `null`을 보내면 지워져 `book.totalPage`로 돌아간다. 현재 쪽이나
  이미 기록한 `endPage`의 최댓값보다 낮추면 400이다.
- 삭제하면 독서 기록·독서 노트·인용구·태그 연결이 모두 함께 삭제된다.
- 409 `이미 등록된 책입니다.` / 404 `서재 항목을 찾을 수 없습니다.`

### ReadingLog

- 생성·수정·삭제가 같은 트랜잭션에서 책의 `currentPage`와 `lastReadAt`을 다시 계산한다. **가장 최근
  기록**(날짜, 종료 시각 순) 기준이고, 기록이 없으면 0과 `null`이다. 직접 고친 `currentPage`도 덮어쓴다.
- `lastReadAt`은 기록 날짜가 아니라 종료 시각이라, 자정을 넘긴 기록은 다음 날이 된다.
- 첫 기록은 "읽고 싶음"을 "읽는 중"으로 바꾸고 `startedAt`을 채운다. 기록을 지워도 되돌아오지 않는다.
- 삭제하면 연결된 인용구는 남고 연결만 풀린다.
- 시작과 종료 시각이 **같으면 허용**한다(0분). 명세의 400 설명에는 `endTime <= startTime`이라고
  적혀 있지만 코드는 종료가 더 이를 때만 거부한다.
- 400: 미래 날짜 · 존재하지 않는 날짜(`2025-02-30`) · `endPage < startPage` · 총 쪽수 초과.

### Quote

- **책(`myBookId`)에 속하고 독서 기록 연결은 선택이다.** 목록 조회는 `myBookId`가 필수이고
  `readingLogId`로 좁힌다. 쪽 순서로 온다.
- 연결할 기록은 같은 책의 것이어야 한다. 아니면 404 `이 책의 독서 기록을 찾을 수 없습니다.`
- `PATCH`에 `readingLogId: null`을 보내면 연결만 푼다.
- 400 `인용 페이지가 총 페이지 수를 초과할 수 없습니다.` / 404 `인용구를 찾을 수 없습니다.`

### BookNote

- 책 한 권에 하나다. `PUT`이 생성과 수정을 겸한다.
- **`PUT`은 이름과 달리 전체 교체가 아니다.** 보낸 섹션만 바뀌고 보내지 않은 섹션은 남는다. 공백만
  보낸 섹션은 지워진다.
- **템플릿을 바꾸면 기존 섹션이 모두 지워진다.** 바꾸기 전에 확인을 받아야 한다.
- 기본 템플릿의 섹션 구성·질문·글자 수 제한은 `GET /api/book-note/templates`가 유일한 출처다. FE에 적지 않는다.
- 사용자 템플릿(`CUSTOM`)은 `template`이 모두 같아 `customTemplateId`로 구분한다. 사용자 템플릿끼리 바꿔도
  템플릿을 바꾼 것이라 기존 섹션이 모두 지워진다.
- **`PUT /api/book-note/custom-templates/{id}`는 전체 교체다.** 보내지 않은 섹션은 템플릿에서 빠지고,
  `description`을 생략하면 빈 문자열이 된다. 섹션의 `key`는 서버가 만들고 이름을 바꿔도 그대로다.
- 사용자 템플릿을 고치면 그것으로 쓴 다른 노트에도 바로 반영된다. 뺀 섹션은 글이 있는 노트에만
  `removed: true`로 맨 뒤에 남고, 거기서 비우면 사라진다.
- 지운 템플릿으로 쓴 노트는 계속 고칠 수 있다(`customTemplate.deleted`). 다른 노트에서 고르면 404다.
- 뺀 섹션과 지운 템플릿은 되살릴 수 없다.

### ReadingGoal

- `month`를 생략하면 연간 목표이고, 응답에서는 `null`로 온다.
- `[year, month, metric]`은 고칠 수 없다. 바꾸려면 지우고 다시 만든다.
- 409 `이미 등록된 독서 목표입니다.`

### Tag · PublicTag · MyBookTag

- **`/api/tag`는 `query` 없이도 동작한다.** 생략하면 전체 목록을 준다. 완성형(`자기계발`)과
  초성(`ㅈㄱㄱㅂ`) 둘 다 매칭한다.
- `Tag`는 소유자 없는 공유 어휘다. `POST /api/my-book-tag`가 없는 값이면 자동으로 만들고, 마지막
  연결을 떼도 `Tag`는 남는다. 409 `이미 등록된 태그입니다.`
- `/api/public-tag`는 **2명 이상이 쓴 태그만** 집계한다(혼자 쓴 자유 텍스트를 공개하지 않기 위해).
  해당하는 태그가 없으면 404가 아니라 `[]`이다.

---

## ③ Swagger 점검 결과

2026-10-08에 명세를 생성해 소스와 대조했다. 발견된 **6건은 모두 BE에서 고쳤고**,
아래는 무엇이 왜 틀렸는지와 재발을 막는 규칙이다 — 같은 실수를 다시 하면 FE가
조용히 깨지는 종류라서 기록을 남긴다.

| #   | 문제                                          | 범위                | 상태    |
| --- | --------------------------------------------- | ------------------- | ------- |
| 1   | nullable 필드가 `type: object`로 생성됨       | 18개 필드 / 8개 DTO | ✅ 수정 |
| 2   | `POST`가 201을 반환하는데 200으로 문서화      | 10개                | ✅ 수정 |
| 3   | 에러 응답이 한 건도 문서화돼 있지 않음        | 57개 전부           | ✅ 수정 |
| 4   | `securitySchemes`가 Bearer인데 실제는 쿠키    | 전역                | ✅ 수정 |
| 5   | `data` 없는 엔드포인트에 스키마가 없음        | 10개                | ✅ 수정 |
| 6   | `GET /api/health`가 봉투 없는 모양으로 문서화 | 1개                 | ✅ 수정 |

현재 상태(재생성해서 실측): `type: object` 누출 **0건** · 에러 응답이 없는 오퍼레이션은
카카오 302 라우트 2개뿐 · `security` 선언 43개 / 미선언 13개(전부 의도적으로 공개이거나
`OptionalAccessTokenGuard`) · 본문 스키마 없는 성공 응답 0건 · 설명 없는 path 파라미터 0건.

### 1. nullable 필드에는 `type`을 반드시 함께 준다

`@ApiProperty({ nullable: true })`에 `type`을 주지 않으면 `string | null` 같은 유니온의
`design:type` 메타데이터가 `Object`로 리플렉트되어 **`{ "type": "object" }`**가 생성된다.
이 명세로 FE 타입을 생성하면 `UserResponseDto.name`·`ReadingLogResponseDto.memo` 같은
필드가 전부 `object`가 되어 못 쓴다.

```ts
// ❌ { type: "object", nullable: true }
@ApiProperty({ description: '닉네임', nullable: true })
name: string | null;

// ✅ { type: "string", nullable: true }
@ApiProperty({ description: '닉네임', nullable: true, type: String })
name: string | null;
```

`enum: Gender`나 `type: Date`를 함께 준 필드는 처음부터 정상이었다 — **`type`을 명시하는
것이 유일한 조건**이다. 선례는 `books/dto/book-image.api-property.ts`에 있었다.

같이 고친 것: **응답에서 항상 존재하고 값만 `null`이 될 수 있는 필드는
`@ApiPropertyOptional`이 아니라 `@ApiProperty` + `nullable`**이다(`memo`·`month`가
`ApiPropertyOptional`이라 required에서 빠져 있었다). 키가 optional인 게 아니라
값이 nullable인 것이다.

### 2. 생성은 201로 문서화한다

`@ApiResponseDto`는 `@ApiOkResponse`(=200) 기반이라 `@HttpCode` 없는 `POST`(= Nest 기본 201)와 어긋났다. 봉투의 `statusCode`도 `res.statusCode`를 읽으므로 201이 된다.

`src/common/response/api-response.decorator.ts`에 **`ApiCreatedResponseDto(Dto)`**를 추가해
생성 10개에 적용했다. `login`·`refresh`·`logout`은 `@HttpCode(HttpStatus.OK)`가 있어 그대로
200이다. 새 `POST`를 만들 때 둘 중 어느 쪽인지 보고 데코레이터를 고른다.

### 3. 에러 응답은 공용 데코레이터로 선언한다

봉투가 모든 에러에서 동일하므로(`ResponseDto`) 엔드포인트마다 스키마를 쓰지 않고
**어떤 상태 코드가 날 수 있는지만** 선언한다.

```ts
// src/common/response/api-error-response.decorator.ts
@ApiErrorResponse(HttpStatus.CONFLICT, '이미 등록된 책')
@ApiUnauthorizedResponse()  // 가드가 붙은 엔드포인트의 401 (문구 통일)
```

`description`을 생략하지 않는다 — "404"만 적으면 부모 리소스가 없는 건지 본인 것이
아닌 건지 문서에서 구분되지 않는다.

### 4. 인증 스킴은 쿠키 2종이고, 가드에는 데코레이터를 붙인다

`.addBearerAuth()`는 흔적만 남은 설정이었다(`AccessTokenStrategy`는 쿠키만 읽는다).
`src/swagger.ts`에서 `addCookieAuth`로 바꿨고, `src/auth/decorators`의
`ApiAccessCookieAuth()` / `ApiRefreshCookieAuth()`를 가드가 붙은 곳에 붙였다.

두 가지 함정:

- **`addCookieAuth`의 세 번째 인자(`securityName`)를 생략하면** 둘 다 기본 이름 `cookie`로
  등록돼 나중 것이 앞 것을 덮어쓴다(실제로 한 번 그렇게 나왔다). 쿠키 이름을 그대로
  security 이름으로 쓴다.
- **`OptionalAccessTokenGuard` 쪽에는 붙이지 않는다.** 비로그인도 정상 동작하는
  엔드포인트에 `security`를 선언하면 "쿠키 필수"라는 거짓이 된다. 대신 "로그인하면
  응답이 달라진다"를 `description`에 적는다.

### 5·6. 봉투를 벗어나는 응답 두 종류

- **핸들러가 아무것도 반환하지 않는 경우**(`DELETE` 전반, `logout`, `refresh`):
  데코레이터를 생략하면 Swagger가 본문 없는 빈 200으로 문서화하지만 실제로는 봉투가
  나간다. **`ApiVoidResponseDto()`**를 쓴다.
- **`GET /api/health`**: `@HealthCheck()`이 terminus 원본 모양을 200/503으로 문서화하는데,
  전역 인터셉터가 성공을 봉투로 감싸고 예외 필터가 503을 정규화해서 둘 다 달라졌다.
  `@ApiResponseDto`/`@ApiErrorResponse`를 **`@HealthCheck()`보다 위에** 놓아 덮어썼다
  (데코레이터는 아래에서 위로 적용된다).

### 함께 고친 사소한 것들

- `DocumentBuilder` 설정을 `main.ts`에서 **`src/swagger.ts`로 분리**했다. 명세만 뽑는
  스크립트가 같은 설정을 import해야 `servers`·`securitySchemes`가 갈라지지 않는다.
- `.setDescription('API 설명')` 플레이스홀더를 봉투·인증·CORS 요약으로 교체하고
  `.addServer('http://localhost:3000')`를 추가했다(이전에는 `servers`가 비어 있어
  문서만 받은 사람이 base URL을 알 수 없었다).
- `GET /api/my-book`의 `status`에 **`ALL`을 enum 목록에 추가**했다. 실제로 받는 값인데
  설명 문구로만 언급돼 있어서 생성 타입과 Swagger UI 드롭다운에서 보낼 수 없었다.
  sentinel은 `MY_BOOK_STATUS_FILTER_ALL` 상수로 뽑아 `@Transform`과 공유한다.
- `GET /api/tag`의 `limit`에 `default: 10`을 명시했다(기본값이 `DefaultValuePipe`에만
  있어 문서에는 `example`만 있었다).
- `{id}` path 파라미터 전부에 `@ApiParam` 설명을 달았다(23곳). `my-book-review`처럼
  식별자가 혼동되는 자리에서는 이게 주석보다 먼저 읽힌다.

---

## ④ 유지 원칙

- **BE 명세가 바뀌면 `npm run contract:pull`을 실행한다.** `git diff docs/contracts/openapi.json`으로
  바뀐 필드를 보고, 명령이 알려준 차이대로 `docs/api-mapping.md`를 고친다.
- 부수 효과나 오류 조건이 바뀌었으면 ②를 고친다. 명세에 나오는 필드·경로는 여기에 옮기지 않는다.
- ③은 "고친 목록"이 아니라 **재발 방지 규칙**으로 읽는다. 새 엔드포인트를 BE에 추가할 때 ③의
  1~5가 체크리스트다. 개수(57개 등)는 2026-10-08 점검 당시의 값이다.
- 경로가 늘거나 줄면 `src/shared/api/constants/endpoints.ts`도 같은 커밋에서 바꾼다.
