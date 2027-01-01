# 작업 지시서: 내 기록법 (사용자 정의 노트 템플릿)

> 2027-01-01에 만들기와 수정이 창에서 페이지로 바뀌었다. 지금 동작은
> `docs/superpowers/specs/2027-01-01-note-template-page-design.md`를 본다. 아래 본문은 창으로 만들 때의 기록이다.

> 지휘 세션이 쓰고 작업자는 고치지 않는다. 시작하기 전에 `docs/feature-recipe.md`와 `docs/briefs/book-note.md`를
> 읽는다. 작성·수정을 묶은 코드 본보기는 `features/save-quote`, 삭제 창은 `features/delete-book-note`다.

## 결과

서재 상세에서 독서 노트를 쓰다가 칸 이름과 질문을 직접 정한 **내 기록법**을 만들고, 고르고, 고치고, 지울 수
있다. 고치거나 지워도 그 기록법으로 이미 쓴 노트의 글은 남는다.

화면에서는 템플릿을 "기록법", 섹션을 "칸"이라고 부른다.

## 단계

단계마다 `npm run check`를 통과시키고 따로 커밋한다. 1단계만 먼저 내보내도 된다.

1. **내 기록법으로 쓴 노트를 열고 저장한다.** 지금 폼은 `CUSTOM`을 몰라 "한 문장 정리"로 바꿔 열고, 그대로
   저장하면 확인 창을 거쳐 원래 글을 지운다. 그래서 이것이 먼저다.
2. **만들고 고른다.**
3. **고치고 지운다.**

## 만들 것

### 1단계

- `entities/book-note` (수정)
  - `bookNoteQueryKeys.customTemplates`와 `useFetchCustomBookNoteTemplates()`. 로그인이 필요한 조회다.
    창에 다시 포커스하거나 다시 연결됐을 때 자동으로 불러오지 않는다. 노트를 쓰는 동안 칸이 바뀌면 안 된다
  - `BookNote`에 `customTemplate`, 칸에 `prompt` · `placeholder` · `maxLength` · `removed`를 더한다
  - `BookNoteContent`는 그대로 둔다. 보기 화면에는 지금처럼 쓴 칸의 이름과 내용만 나온다
- `features/save-book-note` (수정)
  - `toBookNoteTemplateOptions`: 기본 기록법, 내 기록법, 지금 노트를 합쳐 폼이 고를 목록을 만든다
  - 폼 값 `template`을 `templateId`로 바꾼다. 내 기록법은 `template`이 모두 `CUSTOM`이라 그것만으로는 구분되지
    않는다. 확인 창을 띄울지도 `templateId`로 비교한다

### 2단계

- `features/save-book-note-template` (새로) — 만들기·수정 폼. 이 단계에서는 만들기만 쓴다
- `features/save-book-note` (수정) — 선택 목록을 두 묶음으로 나누고 "내 기록법 만들기" 버튼을 둔다
- `widgets/my-book-note` (수정) — 만들기 창을 띄우고, 만든 기록법을 폼에서 고르게 한다

### 3단계

- `features/save-book-note-template` — 수정
- `features/delete-book-note-template` (새로) — 삭제 확인 창
- `features/save-book-note` (수정) — 내 기록법을 골랐을 때 선택 칸 옆에 `⋯` 메뉴(수정·삭제)
- `widgets/my-book-note` (수정) — 수정 창과 삭제 창

## 공개 이름

```ts
// entities/book-note/model
export type BuiltInBookNoteTemplateKey =
  "ONE_SENTENCE" | "BON_KKAE_JEOK" | "KWL" | "THREE_TWO_ONE" | "FREE";
export type BookNoteTemplateKey = BuiltInBookNoteTemplateKey | "CUSTOM";
/** 폼이 고르는 값. 내 기록법은 `CUSTOM:12`처럼 ID를 붙인다. */
export type BookNoteTemplateId = BuiltInBookNoteTemplateKey | `CUSTOM:${number}`;
export const CUSTOM_BOOK_NOTE_TEMPLATE_MAX_COUNT = 20;

/** 기본 기록법(`BookNoteTemplate`)의 `template`은 `BuiltInBookNoteTemplateKey`로 좁힌다. */
export interface CustomBookNoteTemplate {
  id: number;
  name: string;
  description: string;
  sections: BookNoteTemplateSection[];
}
export interface BookNoteSection extends BookNoteTemplateSection {
  content: string;
  removed: boolean;
}
export interface BookNote {
  // 기존 필드에 더한다
  customTemplate: { id: number; name: string; deleted: boolean } | null;
}

// entities/book-note/lib
export const toCustomBookNoteTemplateId: (id: number) => BookNoteTemplateId;
export const getBookNoteTemplateId: (
  note: Pick<BookNote, "template" | "customTemplate">,
) => BookNoteTemplateId;

// features/save-book-note/model
export interface BookNoteTemplateOption {
  id: BookNoteTemplateId;
  template: BookNoteTemplateKey;
  customTemplateId: number | null;
  name: string;
  description: string;
  recommended: boolean;
  /** 지운 기록법. 그것으로 쓴 노트에서만 나온다. */
  deleted: boolean;
  sections: (BookNoteTemplateSection & { removed: boolean })[];
}
export const createSaveBookNoteSchema: (
  options: readonly BookNoteTemplateOption[],
) => z.ZodType; // { templateId, contents }

// features/save-book-note/lib
export const toBookNoteTemplateOptions: (input: {
  builtIn: readonly BookNoteTemplate[];
  custom: readonly CustomBookNoteTemplate[];
  note: BookNote | null;
}) => BookNoteTemplateOption[];
export const toSaveBookNoteRequest: (
  values: SaveBookNoteFormValues,
  options: readonly BookNoteTemplateOption[],
  note: BookNote | null,
) => RequestSaveBookNoteDTO | null;
export const getSaveBookNoteErrorMessage: (
  error: unknown,
  template: BookNoteTemplateKey,
) => string;

// features/save-book-note/ui — SaveBookNoteForm에 더할 props
onCreateTemplate: (context: {
  /** 만든 기록법을 폼에서 고른다. */
  select: (id: BookNoteTemplateId) => void;
}) => void;
onEditTemplate: (
  template: CustomBookNoteTemplate,
  context: { unsavedKeys: string[] },
) => void;
onDeleteTemplate: (
  template: CustomBookNoteTemplate,
  context: { hasUnsavedText: boolean },
) => void;

// features/save-book-note-template
export const saveBookNoteTemplateSchema: z.ZodType;
// { name: string; sections: { sectionKey: string | null; label: string; prompt: string }[] }
export const toCreateBookNoteTemplateRequest: (
  values: SaveBookNoteTemplateFormValues,
) => RequestCreateBookNoteTemplateDTO;
/** 바뀐 것이 없으면 `null`. */
export const toUpdateBookNoteTemplateRequest: (
  values: SaveBookNoteTemplateFormValues,
  template: CustomBookNoteTemplate,
) => RequestUpdateBookNoteTemplateDTO | null;
export const getSaveBookNoteTemplateErrorMessage: (error: unknown) => string;
export const useCreateBookNoteTemplate: () => UseMutationResult<
  CustomBookNoteTemplate, APIError, RequestCreateBookNoteTemplateDTO
>;
export const useUpdateBookNoteTemplate: () => UseMutationResult<
  CustomBookNoteTemplate, APIError,
  { id: number; payload: RequestUpdateBookNoteTemplateDTO }
>;
export function SaveBookNoteTemplateForm(props: {
  /** 있으면 수정, 없으면 만들기. */
  template?: CustomBookNoteTemplate;
  /** 빼면 저장하지 않은 글이 사라지는 칸의 key. */
  unsavedKeys?: readonly string[];
  onSaved: (template: CustomBookNoteTemplate) => void;
  onCancel: () => void;
}): ReactNode;

// features/delete-book-note-template
export const useDeleteBookNoteTemplate: () => UseMutationResult<void, APIError, number>;
export function DeleteBookNoteTemplateDialog(props: {
  /** `null`이면 창이 닫힌 상태다. */
  template: Pick<CustomBookNoteTemplate, "id" | "name"> | null;
  hasUnsavedText: boolean;
  onCancel: () => void;
  onDeleted: () => void;
}): ReactNode;
```

## 계약

- `GET /api/book-note/custom-templates` → `CustomBookNoteTemplateResponseDto[]`. 만든 순서이고 지운 것은 없다
- `POST /api/book-note/custom-templates`(`CreateCustomBookNoteTemplateDto`) → 201, 만든 기록법
- `PUT /api/book-note/custom-templates/{id}`(`UpdateCustomBookNoteTemplateDto`) → 바꾼 기록법
- `DELETE /api/book-note/custom-templates/{id}` → 응답 데이터가 없다
- `PUT /api/book-note/by-my-book/{myBookId}`(`UpsertBookNoteDto`): `template`이 `CUSTOM`이면
  `customTemplateId`가 필수이고, 아니면 **보내지 않는다**(보내면 400)

제한: 한 사람이 20개까지, 기록법마다 칸 1~10개. 이름과 칸 이름은 1~30자, 안내 질문은 100자까지다. 서버는
앞뒤 공백을 지우고 **코드 포인트**로 센다. `value.length`가 아니라 `[...value].length`로 센다. 칸의 내용은
칸마다 온 `maxLength`를 따른다(내 기록법은 1,000자).

## 서버 동작

- 칸의 `key`는 서버가 만들고 이름을 바꿔도 그대로다. 그래서 이름을 바꿔도 쓴 글이 남는다.
- 수정은 전체 교체다. 보내지 않은 칸은 빠지고, `key` 없이 보낸 칸은 새로 생긴다. **`description`을 빼고 보내면
  빈 문자열이 된다.**
- 기록법을 고치면 그것으로 쓴 다른 책의 노트에도 바로 반영된다.
- 뺀 칸은 그 칸에 글이 있는 노트에만 `removed: true`로 맨 뒤에 온다. 거기서는 고칠 수 있고, 비우면 사라진다.
  글이 없던 노트에서 뺀 칸에 쓰면 400이다.
- 지운 기록법으로 쓴 노트는 계속 보고 고칠 수 있다(`customTemplate.deleted: true`). 다른 노트에서 고르면 404다.
- 뺀 칸과 지운 기록법은 되살릴 수 없다.

## 캐시 영향

| 동작 | 갱신할 키 |
|---|---|
| 만들기 | `bookNoteQueryKeys.customTemplates`의 끝에 응답을 붙인 뒤 무효화. 바로 골라야 해서 먼저 넣는다 |
| 수정 | `customTemplates`에서 그 항목을 응답으로 교체한 뒤 무효화. `bookNoteQueryKeys.byMyBook._def` 무효화 |
| 삭제 | `customTemplates`에서 그 항목을 뺀 뒤 무효화. `bookNoteQueryKeys.byMyBook._def` 무효화 |
| 수정·삭제가 404 | `customTemplates` 무효화. 다른 곳에서 이미 지운 것이다 |
| 노트 저장 | 지금과 같다 |

목록을 아직 받지 않았으면 만들지 않고 무효화만 한다. 무효화는 기다리지 않는다.

## 폼에서 주의할 것

### 노트 폼

- 목록 순서는 내 기록법(만든 순서) → 기본 기록법(서버 순서)이다. 처음 쓸 때는 지금처럼 `recommended`인 기본
  기록법이 골라져 있다.
- 기본 기록법과 내 기록법 **둘 다** 받은 뒤에 폼을 연다. 하나라도 실패하면 `QueryState`로 재시도를 준다. 내
  기록법의 실패를 "없음"으로 보면 쓰던 기록법이 지운 것으로 잘못 보인다.
- 지금 노트의 기록법에는, 목록에 없지만 노트에 글이 있는 칸을 `removed: true`로 맨 뒤에 붙인다.
- 지금 노트의 내 기록법이 목록에 없으면 노트 응답의 칸으로 `deleted: true`인 선택지를 만들어 내 기록법의 끝에
  넣는다.
- 칸 구성은 **다시 불러온 최신 노트**로 만들고, 바뀐 칸인지는 지금처럼 **폼을 열 때의 노트**와 비교한다. 폼을 연
  채 기록법을 고치면 둘이 달라진다.
- 폼을 연 뒤에 생긴 칸은 빈 문자열로 시작한다. 값이 `undefined`여도 검사가 실패하거나 React가 경고하면 안 된다.
- 고른 기록법이 목록에서 사라지면 폼을 처음 열 때의 기록법으로 돌아간다. 다른 칸에 쓰던 글은 남는다.
- 선택 칸은 `FormSelect`로 묶음을 만들 수 없으므로 `select.tsx`의 `SelectGroup`과 `SelectLabel`로 조립한다
  (`src/shared/ui/select/CLAUDE.md`). 내 기록법이 없으면 묶음 제목 없이 지금처럼 한 목록으로 보인다.
- `onEditTemplate`의 `unsavedKeys`는 지금 글이 있는 칸 가운데 **저장된 글이 없는** 칸이다. 저장된 글이 있는 칸은
  빼도 노트에 남으므로 넣지 않는다.
- `onDeleteTemplate`의 `hasUnsavedText`는 지금 노트가 그 기록법으로 저장돼 있으면 늘 `false`다. 지워도 계속 쓸 수
  있다.

### 기록법 폼

- **창은 노트 폼의 `<form>` 밖에서 그린다.** React에서는 창 안 폼의 submit이 바깥 폼으로 올라가 노트까지
  저장된다. 그래서 노트 폼은 콜백만 부르고 창은 `widgets/my-book-note`가 형제로 둔다.
- `Dialog`에 `disablePointerDismissal`을 켜고, `DialogForm` → `DialogBody` → `errors.root` → `DialogFooter` 순으로
  두고, `useDialogCloseLock`을 부른다.
- 만들기는 빈 칸 하나에서 시작한다. 칸이 하나뿐이면 옮길 곳도 뺄 것도 없으므로 칸의 `⋯` 메뉴를 보이지 않는다.
  열 개면 "칸 추가" 자리에 안내를 보인다.
- 순서 바꾸기와 빼기는 칸마다 있는 `⋯` 메뉴(위로·아래로·빼기)로 한다. 맨 위 칸의 "위로"와 맨 아래 칸의
  "아래로"는 `disabled`다.
- **위로·아래로를 눌러도 메뉴를 닫지 않는다.** 여러 칸을 옮길 때 매번 다시 열지 않게 한다. 메뉴는 옮긴 칸을
  따라가고, 포커스는 누른 항목에 남는다. 그 항목이 `disabled`가 되면 반대쪽 항목으로 옮긴다. 옮긴 칸은 보이게
  스크롤한다. Chrome은 스스로 맞추지만 Safari는 그러지 않아 창 밖으로 나간다.
- 칸을 빼면 다음 칸의 `⋯`로, 마지막 칸이었으면 앞 칸의 `⋯`로 포커스를 옮긴다. 한 칸만 남아 `⋯`가 없으면 그 칸의
  이름으로 옮긴다. 칸을 추가하면 새 칸의 이름으로 옮긴다.
- 메뉴가 열려 있을 때 ESC는 메뉴만 닫는다. 창까지 닫히면 쓰던 내용을 잃는다.
- 저장하는 동안 칸의 `⋯`와 "칸 추가"를 `disabled`로 둔다.
- 목록의 React key는 `useFieldArray`가 준 `id`를 쓴다. 순번을 쓰면 옮긴 뒤 다른 칸의 글자가 보인다.
- 설명 입력칸은 두지 않는다. 수정할 때는 **원래 `description`을 그대로** 보낸다. 빼고 보내면 지워진다.
- 새 칸은 `key`를 빼고 보낸다. `null`을 보내면 400이다.
- 바뀐 것이 없으면 요청하지 않고 `onSaved`에 원래 기록법을 넘긴다.
- 수정은 목록을 다시 불러온 뒤 최신 내용으로 연다. 서버는 보내지 않은 칸을 모두 빼므로, 오래된 내용으로 저장하면
  다른 곳에서 추가한 칸이 빠진다. 불러오는 동안에는 창을 열지 않고 선택 칸 옆의 `⋯` 버튼을 `disabled`로 둔다. 불러오지
  못하면 창을 열지 않고 선택 칸 아래에 알린다. 그사이 지워졌으면 폼이 스스로 처음 기록법으로 돌아간다.
- `unsavedKeys`에 있는 칸을 빼고 저장하면 먼저 `AlertDialog`로 확인한다. 취소하면 창으로 돌아가고 입력값은 남는다.
- 20개일 때 "내 기록법 만들기"를 누르면 창을 열지 않고 버튼 아래에 안내를 보인다. 버튼을 막지 않는다.

## 화면

노트 폼

- "내 기록법 만들기"는 선택 칸 아래의 `ghost` 버튼이다. 로즈 버튼은 노트 폼의 "저장"과 창의 저장 버튼뿐이다.
- 선택 칸 옆의 `⋯` 메뉴는 `widgets/my-book-pages/ui/book-page-item.tsx`의 `BookPageMenu`와 같은 모양이다.
  기본 기록법과 지운 기록법에는 보이지 않는다.

기록법 폼

칸 이름 → 안내 질문 → 칸 추가 순으로 눈에 띄어야 하고, 칸의 `⋯`는 뒤로 물러나 있어야 한다.

- 기록법의 이름은 `FormInput`이다. 칸에는 `Input`을 쓰지 않고, 테두리 없는 입력칸 둘(이름, 그 바로 아래 안내
  질문)을 **밑줄 하나**로 묶는다.

| 요소 | 모양 |
|---|---|
| 칸 이름 | 18px / 600, `text-title`, 높이 36px. 오른쪽에 `⋯` 자리를 비운다 |
| 안내 질문 | 400, `text-foreground-variant`, 높이 32px. 글씨는 16px, `Input`처럼 `md`부터 줄여 14px |
| placeholder | 400, `text-placeholder` |
| 밑줄 | 1px `border-input`. 장식 구분선(`border-border`)이 아니라 입력칸의 경계라 3:1을 넘어야 한다 |
| 칸의 안쪽 여백 | 위아래 8px. 칸 사이는 밑줄로만 나눈다 |
| 칸의 `⋯` | `ghost` 아이콘 버튼, `text-muted-foreground`, 칸의 오른쪽 위. 늘 보인다 |
| 칸 추가 | 마지막 칸 아래의 `ghost` 버튼. 면을 깔지 않고 글씨는 600, 왼쪽 끝을 칸 이름에 맞춘다 |
| 칸 개수 | "칸" 라벨의 오른쪽 끝, 13px `text-muted-foreground` + `tabular-nums` |

- 둘 가운데 어디에 포커스가 가든 밑줄이 `ring` 색 2px로 바뀐다. 굵어질 때 아래 내용이 밀리지 않게 한다.
- 오류가 있으면 밑줄이 `destructive` 색이 되고, 문구는 밑줄 위, 안내 질문 아래에 보인다. 이름과 질문이 모두 틀리면
  이 순서로 두 줄이다. 각 입력칸에 `aria-invalid`와 `aria-describedby`를 준다.
- 안내 질문의 글씨를 좁은 화면에서 줄이지 않는다. 16px보다 작으면 iOS Safari가 화면을 확대한다. 그래서 크기보다
  굵기와 색으로 이름과 구분한다.
- 칸의 `⋯` 메뉴도 `BookPageMenu`와 같은 모양이고, "빼기"만 `text-destructive-text`다.
- 이 밑줄 입력은 `features/save-book-note-template/ui`에만 둔다. 쓰는 곳이 하나라 `shared/ui`로 올리지 않는다.

## 문구

노트 폼

- 묶음 제목: `내 기록법` · `기본 기록법`
- 지운 기록법: `<이름> (삭제함)`
- 뺀 칸의 질문 뒤: `기록법에서 뺀 칸이에요. 비우고 저장하면 사라져요.`
- 20개일 때: `20개까지 만들 수 있어요. 안 쓰는 기록법을 지워주세요.`
- 수정하려는데 못 불러왔을 때: `기록법을 불러오지 못했어요. 다시 시도해주세요.`
- 저장이 404이고 내 기록법일 때: `이 기록법을 찾을 수 없어요. 다른 기록법을 골라주세요.`
- 저장이 400이고 내 기록법일 때: `기록법이 다른 곳에서 바뀌었을 수 있어요. 쓴 글을 복사해 둔 뒤 다시 열어주세요.`

기록법 폼

- 제목과 버튼: `내 기록법 만들기` / `만들기`(`만드는 중…`), `기록법 수정` / `저장`(`저장 중…`), `취소`, `칸 추가`
- 수정할 때의 설명: `이 기록법으로 쓴 다른 노트에도 바로 반영돼요.`
- 라벨: `이름` · `칸`. 칸 개수: `<개수> / 10`
- 칸의 placeholder: `칸 이름` · `안내 질문 (선택)`. 보이는 라벨이 따로 없으므로 `aria-label`로
  `<순번>번째 칸 이름` · `<순번>번째 칸 안내 질문`을 준다
- 칸의 메뉴: 버튼의 `aria-label`은 `<순번>번째 칸 메뉴`, 항목은 `위로` · `아래로` · `빼기`
- 빈 이름: `이름을 적어주세요.` / 빈 칸 이름: `칸 이름을 적어주세요.`
- 넘칠 때: `<상한>자까지 쓸 수 있어요. 지금 <글자 수>자예요.`
- 열 개일 때: `칸은 10개까지 만들 수 있어요.`
- 쓰던 글이 있는 칸을 뺄 때: `쓰던 글이 있는 칸을 뺄까요?` /
  `'<칸 이름>' 칸에 쓰던 글은 아직 저장하지 않아 사라져요. 되돌릴 수 없어요.` / `빼고 저장`. 여러 칸이면
  `'인물', '장면' 칸에`처럼 잇고, 칸 이름은 창을 열 때의 이름을 쓴다
- 400: `다른 곳에서 먼저 고쳤을 수 있어요. 창을 닫고 다시 열어주세요.`
- 404: `이미 지운 기록법이에요.` / 409: 노트 폼의 20개 안내와 같다

삭제 창

- `'<이름>' 기록법을 삭제할까요?` / `이미 쓴 노트는 그대로 남아요. 새 노트에는 고를 수 없고, 되돌릴 수 없어요.`
- `hasUnsavedText`이면 뒤에 `지금 쓰던 글은 아직 저장하지 않아 사라져요.`
- `삭제`(`삭제 중…`) · `취소` / 404: `이미 지운 기록법이에요.`

그 밖의 오류는 `error.userMessage`다.

## 테스트할 동작

### 1단계

- `getBookNoteTemplateId`: `FREE` 노트는 `"FREE"`, `customTemplate.id`가 12인 `CUSTOM` 노트는 `"CUSTOM:12"`다.
- 목록은 내 기록법, 기본 기록법 순이고 각각 받은 순서를 지킨다.
- 내 기록법 12의 목록에 `c_a`만 있고 노트에 `c_a`와 글이 있는 `c_b`가 있으면, 칸은 `c_a`, `c_b` 순이고 `c_b`만
  `removed: true`다. `c_b`의 글이 비었으면 나오지 않는다.
- 노트의 내 기록법 12가 목록에 없으면 `deleted: true`이고 칸은 노트의 칸과 같다. 노트가 `null`이면 `deleted`인
  선택지가 없다.
- `CUSTOM` 노트에서 한 칸만 고치면 `{ template: "CUSTOM", customTemplateId: 12, sections: [그 칸] }`을 보낸다.
  고치지 않으면 `null`이다.
- 기본 기록법의 요청에는 `customTemplateId`라는 키 자체가 없다.
- 내 기록법 12에서 13으로 바꾸면 둘 다 `CUSTOM`이어도 채운 칸을 전부 보내고, 저장하기 전에 확인 창이 뜬다.
- 뺀 칸을 비우면 `{ key: "c_b", content: "" }`를 보낸다.
- 1,000자는 통과하고 1,001자는 막는다. 고르지 않은 기록법의 칸이 길거나 `undefined`여도 막지 않는다.
- 지운 기록법으로 쓴 노트를 열면 선택 칸에 `소설 노트 (삭제함)`이 보이고, 그대로 저장하면 요청이 없다.
- 내 기록법을 불러오지 못하면 폼 대신 다시 시도 버튼이 나온다.

### 2단계

- 이름은 30자까지 받고 31자는 막는다. `"👍".repeat(30)`은 통과한다. 공백뿐이면 막는다. 칸 이름도 같다.
- 안내 질문은 비워도 되고 100자까지 받는다. 칸은 1개와 10개가 통과하고 0개와 11개는 막는다.
- 만들기 요청에는 `key`와 `description`이 없고, 앞뒤 공백을 지운 값이 화면 순서대로 들어 있다.
- 칸이 셋일 때 `3번째 칸 메뉴`에서 "위로"를 두 번 누르면 메뉴를 다시 열지 않고도 맨 위로 가고, "위로"가
  `disabled`가 된다. 저장하면 바뀐 순서로 보낸다.
- 두 번째 칸을 빼면 그 칸만 빠지고 나머지 칸의 글은 그대로다. 한 칸만 남으면 칸의 메뉴가 없다.
- 칸이 열 개면 "칸 추가" 대신 안내가 보인다.
- 칸의 메뉴를 연 채 ESC를 누르면 메뉴만 닫히고 창과 입력값은 남는다.
- 칸 이름이 빈 채 저장하면 그 칸에 `칸 이름을 적어주세요.`가 보이고 요청이 없다.
- 만들면 목록 끝에 바로 들어가고, 폼에서 그 기록법이 골라지며 새 칸은 비어 있다. 전에 고른 기록법으로 돌아가면
  쓰던 글이 남아 있다.
- 창에서 만들어도 노트 저장 요청은 나가지 않는다.
- 연달아 눌러도 요청은 한 번이다. 실패하면 창이 열린 채 입력값이 남고 목록은 그대로다. 409면 20개 안내가 보인다.
- 내 기록법이 20개면 만들기를 눌러도 창이 열리지 않고 안내가 보인다.
- 내 기록법이 없으면 묶음 제목이 보이지 않는다.

### 3단계

- 이름만 바꾸면 모든 칸의 `key`와 원래 `description`을 함께 보낸다. 새 칸에는 `key`라는 키 자체가 없다.
  바꾸지 않고 저장하면 요청 없이 `onSaved`가 불린다.
- 수정하면 목록의 그 항목이 응답으로 바뀌고, 모든 책의 노트가 무효화된다. 실패하면 그대로다.
- 수정을 누르면 목록을 다시 불러오고, 그사이 추가된 칸이 창에 보인다.
- 저장하지 않은 글이 있는 칸을 빼고 저장하면 확인하기 전에는 요청이 없다. 이미 저장된 글이 있는 칸이면 묻지 않고
  저장하며, 노트 폼의 맨 아래에 뺀 칸 안내와 함께 남는다.
- 삭제하면 목록에서 빠진다. 새 노트였으면 추천 기록법으로 돌아가고, 그 기록법으로 쓴 노트였으면 `(삭제함)`으로
  계속 쓸 수 있다.
- 새 노트에 쓰던 글이 있으면 삭제 창에 쓰던 글이 사라진다는 문장이 보인다. 그 기록법으로 쓴 노트에서는 보이지
  않는다.
- 삭제 중에는 ESC로 닫히지 않고, 실패하면 창이 열린 채 이유가 보인다.
- 기본 기록법과 지운 기록법에는 `⋯` 메뉴가 없다.

## 만들지 않는 것

- 기록법 설명 입력, 기본 기록법을 복사해 시작하기, 끌어서 순서 바꾸기, 설정 화면에서 모아 보기
- 지운 기록법과 뺀 칸 되살리기. 백엔드 API가 먼저 필요하다
- 노트를 쓰는 동안 다른 기기에서 뺀 칸에 쓰던 글 지키기. 서버가 그 글을 받지 않는다. 폼이 스스로 목록을 다시
  불러오지 않게 해 드물게만 생기게 하고, 저장이 거절되면 글을 복사해 두라고 안내한다

## 고칠 수 있는 파일

이 목록 밖은 고치지 않는다. 필요하면 멈추고 "공용 변경 요청"에 적는다.

- `src/entities/book-note/**` · `src/features/save-book-note/**`
- `src/features/save-book-note-template/**` · `src/features/delete-book-note-template/**`
- `src/features/delete-book-note/ui/delete-book-note-dialog.test.tsx`: 늘어난 `BookNote` 필드를 채우는 것만

기존 `to-save-book-note-request.test.ts`는 `templateId`와 새 인자에 맞춰 고친다. 확인하던 동작은 줄이지 않는다.

## 지휘 세션이 하는 일

- 1단계 전: `npm run contract:pull`로 명세를 갱신하고 `API_ENDPOINTS.BOOK_NOTE`에 `CUSTOM_TEMPLATES`와
  `CUSTOM_TEMPLATE_BY_ID(id)`를 더한다
- 단계마다: `src/widgets/my-book-note/**`를 연결하고, 노트 응답을 흉내 낸 테스트(`views/my-book-detail-view`,
  `widgets/my-book-shelf-status`)에 새 필드를 채운다
- 문서
  - `DESIGN.md`의 "이 저장소의 규칙": 내 기록법 창에서 칸 이름과 안내 질문은 테두리 상자 대신 밑줄 하나로 묶는다는
    예외를 이유와 함께 적는다. 칸이 열 개까지 늘어 상자를 쓰면 카드 목록처럼 보인다. 다른 폼은 `Input`을 쓴다
  - `docs/api-mapping.md`: BookNote 표에 네 줄을 더하고 개수를 고친다(43 → 47, features 22 → 25, entities 18 → 19)
  - `docs/api-spec.md`의 BookNote: "섹션 구성의 유일한 출처"를 기본 기록법으로 한정하고 위 "서버 동작"을 더한다
  - `docs/briefs/book-note.md`: "노트 응답에는 칸의 이름과 내용만 있다"를 고친다
  - `docs/feature-recipe.md` 1장 표: `save-book-note-template` · `delete-book-note-template`을 더한다

## 준비

- 최신 `main`에서 새 브랜치를 만든다.
- `npm ci && npx next typegen`
- 개발 서버를 띄우지 않는다. `.env.local`이 없고, 다른 포트는 백엔드가 막을 수 있다.
- 자기 브랜치에만 커밋하고 push하지 않는다.

## 완료 기준

- [x] 단계마다 `npm run check` 통과
- [x] 위 "테스트할 동작"마다 대응하는 테스트가 있다
- [x] (지휘 세션) `npm run build` 통과
- [x] (지휘 세션) 1280px과 375px에서 만들기, 열 칸짜리 창의 스크롤, 순서 바꾸기, `⋯` 메뉴를 확인한다.
      맨 아래 칸의 메뉴가 창에 가리지 않고, 좁은 화면에서 이름과 질문을 잘못 누르지 않는지 본다
- [x] (지휘 세션) 키보드만으로 만들고, 순서를 바꾸고, 지울 수 있다
- [x] (시험용 계정) 실제 백엔드에서 만들기, 노트 저장, 칸 빼기, 삭제가 된다

## 보고 양식

- 만든 것과 고친 것
- 검사 결과(실패했으면 출력 그대로)
- 공용 변경 요청
- 규칙이 애매해서 스스로 정한 것
