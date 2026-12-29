# 서재 상세에서 완독하고 별점 매기기 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 서재 상세에서 "다 읽었어요"를 누르면 별이 열리고, 별을 누르면 완독과 별점이 한 번에 저장되게 한다.

**Architecture:** 이미 서재 상세의 책 머리에 있는 `RateMyBook`이 "다 읽었어요" 버튼과 열린 상태를 함께 갖는다. 별이 열렸는지는 이 컴포넌트의 state이고, 완독했는지는 지금처럼 조회한 책의 상태로 정한다. 저장은 있던 `useUpdateMyBook`을 그대로 쓴다. 이 훅이 누르는 즉시 완독으로 바꾸고 실패하면 되돌리므로, 열린 상태를 저장된 뒤에만 끄면 실패한 뒤 별이 열린 채 남는다.

**Tech Stack:** Next.js 16, React 19, TanStack Query 5, Tailwind 4, Vitest + Testing Library

**Spec:** `docs/superpowers/specs/2026-12-29-finish-my-book-design.md`

## Global Constraints

- 문구는 그대로 쓴다: `다 읽었어요` · `이 책은 어땠나요?` · `별점 없이 완독` · `별점 그대로 완독` · `취소`
- 완독과 별점은 요청 하나로 보낸다: `PATCH /api/my-book/{id}`에 `{ status: "READ", rating: n }`
- 별점을 지우면 `{ rating: 0 }`만 보낸다. 완독은 풀지 않는다.
- `RatingInput`에는 책과 완독을 가리키는 말이나 규칙을 넣지 않는다. `shared`는 도메인을 모른다.
- 로즈 버튼을 쓰지 않는다. "다 읽었어요"는 `secondary`, 별 아래 두 버튼은 `ghost`이고 모두 `size="sm"`이다.
- 백엔드, 검색 상세, 서재 목록, `useUpdateMyBook`은 바꾸지 않는다.
- 작업 브랜치는 `feature-rating`이다. `docs/portfolio-review.md`는 커밋에 담지 않고 `git add -A`를 쓰지 않는다. push하지 않는다.
- 커밋 메시지는 아래 제목에 이유를 적은 본문을 붙인다.

## Review Focus

1. 다시 읽는 책에 **예전과 같은 별점**을 줄 때: 완독으로 저장된다. `RatingInput`은 값이 같으면 알리지 않으므로, 열린 별에는 예전 별점을 넘기지 않는다. (작업 2)
2. 저장에 **실패한 뒤 취소**할 때: 오류 문구도 함께 사라진다. 뮤테이션의 오류는 저절로 지워지지 않는다. (작업 2)
3. 저장해서 **상태가 바뀌는 순간**: 누른 별에 포커스가 남는다. 상태마다 별을 따로 그리면 새로 만들어지면서 포커스가 문서 처음으로 간다. (작업 2)
4. 키보드로 **"별점 없이 완독"**을 누를 때: 버튼이 사라져도 포커스가 별에 있다. (작업 2)
5. **"읽고 싶음"**인 책: 기록이 없어도 바로 완독할 수 있다. (작업 2)

---

### Task 1: 바깥에서 별로 포커스를 옮길 수 있게 하기

**Files:**
- Modify: `src/shared/ui/rating-input.tsx` · `src/views/rating-input-demo-doc.tsx`(props 표에 `ref` 한 줄)
- Test: `src/shared/ui/rating-input.test.tsx`

**Interfaces:**
- Produces:

```ts
/** `focus()`는 Tab이 멈추는 별, 즉 고른 별로 간다. 아직 매기지 않았으면 첫 별이다. */
export interface RatingInputHandle { focus: () => void }

// RatingInputProps에 추가
ref?: Ref<RatingInputHandle>;
```

- [x] **Step 1: 실패하는 테스트를 쓴다**

```tsx
it("바깥에서 포커스를 주면 고른 별로, 매기기 전이면 첫 별로 간다", () => {
  const ref = createRef<RatingInputHandle>();
  const props = {
    ref,
    "aria-label": "내 별점",
    prompt: "어땠나요?",
    onChange: () => {},
  };
  const { rerender } = render(<RatingInput {...props} value={0} />);
  act(() => ref.current?.focus());
  expect(document.activeElement).toBe(star(1));

  rerender(<RatingInput {...props} value={4} />);
  act(() => ref.current?.focus());
  expect(document.activeElement).toBe(star(4));
});
```

- [x] **Step 2: 실패를 확인한다**

Run: `npx vitest run src/shared/ui/rating-input.test.tsx`
Expected: 새 테스트만 FAIL (`document.activeElement`가 `body`)

- [x] **Step 3: `useImperativeHandle`로 `focus`를 내보낸다**

있던 `focusStar(value || 1)`을 부른다. 데모 문서의 `ref` 설명은 "`focus()`로 고른 별에 포커스를 줍니다."로 적는다.

- [x] **Step 4: 통과를 확인한다**

Run: `npx vitest run src/shared/ui/rating-input.test.tsx`
Expected: PASS (7개)

- [x] **Step 5: 커밋한다**

```bash
git add -- src/shared/ui/rating-input.tsx src/shared/ui/rating-input.test.tsx src/views/rating-input-demo-doc.tsx
git commit -m "(shared/ui/rating-input): ✨ 바깥에서 별로 포커스를 옮길 수 있게 함"
```

---

### Task 2: "다 읽었어요"와 별 열기

**Files:**
- Modify: `src/features/update-my-book/ui/rate-my-book.tsx`
- Test: `src/features/update-my-book/ui/rate-my-book.test.tsx`

**Interfaces:**
- Consumes: `RatingInput`의 `ref`(작업 1), `useUpdateMyBook()`의 `mutate` · `reset` · `isPending` · `error`
- Produces: `RateMyBook({ myBook }: { myBook: MyBookDetail })`. 이름과 props가 그대로라 `src/views/my-book-detail-view.tsx`는 고치지 않는다.

- [x] **Step 1: 실패하는 테스트를 쓴다**

있던 세 테스트는 그대로 둔다. `vitest`에서 `describe`를 더 가져오고, 파일 위쪽 도우미에 아래를 더한다.

```tsx
const button = (name: string) => screen.getByRole("button", { name });
const spyOnPatch = (saved: Partial<MyBookDetailDTO> = {}) =>
  vi.spyOn(apiClient, "patch").mockResolvedValue({ ...MY_BOOK, ...saved });
```

```tsx
it.each(["WANT_TO_READ", "CURRENTLY_READING"] as const)(
  "%s: 별을 누르면 완독과 별점을 요청 하나로 저장하고, 누른 별에 포커스가 남는다",
  async (status) => {
    await renderRating({ status });
    const patch = spyOnPatch({ status: "READ", rating: 4 });

    fireEvent.click(button("다 읽었어요"));
    expect(document.activeElement).toBe(star(1));
    expect(patch).not.toHaveBeenCalled();

    star(4).focus();
    fireEvent.click(star(4));

    await waitFor(() =>
      expect(patch.mock.calls).toEqual([
        ["/api/my-book/7", { status: "READ", rating: 4 }],
      ]),
    );
    expect(star(4).getAttribute("aria-checked")).toBe("true");
    expect(document.activeElement).toBe(star(4));
    expect(screen.queryByRole("button", { name: "취소" })).toBeNull();
  },
);

it("별점 없이 완독하면 상태만 보내고, 나중에 매길 별을 남긴다", async () => {
  await renderRating({ status: "CURRENTLY_READING" });
  const patch = spyOnPatch({ status: "READ" });

  fireEvent.click(button("다 읽었어요"));
  fireEvent.click(button("별점 없이 완독"));

  await waitFor(() =>
    expect(patch.mock.calls).toEqual([["/api/my-book/7", { status: "READ" }]]),
  );
  expect(screen.queryByRole("button", { name: "취소" })).toBeNull();
  expect(document.activeElement).toBe(star(1));
});

it.each([
  ["취소", () => fireEvent.click(button("취소"))],
  ["Esc", () => fireEvent.keyDown(star(1), { key: "Escape" })],
])("%s로 닫으면 저장하지 않고 버튼으로 돌아간다", async (_name, close) => {
  await renderRating({ status: "CURRENTLY_READING" });
  const patch = spyOnPatch();

  fireEvent.click(button("다 읽었어요"));
  close();

  expect(screen.queryByRole("radiogroup")).toBeNull();
  expect(document.activeElement).toBe(button("다 읽었어요"));
  expect(patch).not.toHaveBeenCalled();
});

it("완독을 저장하지 못하면 별이 열린 채 이유를 보이고, 취소하면 이유도 사라진다", async () => {
  await renderRating({ status: "CURRENTLY_READING" });
  vi.spyOn(apiClient, "patch").mockRejectedValue(APIError.network());

  fireEvent.click(button("다 읽었어요"));
  fireEvent.click(star(5));

  expect(await screen.findByText(/서버에 연결할 수 없습니다/)).toBeTruthy();
  expect(star(5).getAttribute("aria-checked")).toBe("false");

  fireEvent.click(button("취소"));
  await waitFor(() =>
    expect(screen.queryByText(/서버에 연결할 수 없습니다/)).toBeNull(),
  );
  expect(button("다 읽었어요")).toBeTruthy();
});

describe("다시 읽는 책", () => {
  const REREADING = { status: "CURRENTLY_READING", rating: 4 } as const;

  it("예전 별점을 고치면 별점만 저장한다", async () => {
    await renderRating(REREADING);
    const patch = spyOnPatch({ ...REREADING, rating: 5 });

    fireEvent.click(star(5));

    await waitFor(() =>
      expect(patch.mock.calls).toEqual([["/api/my-book/7", { rating: 5 }]]),
    );
    expect(button("다 읽었어요")).toBeTruthy();
  });

  it("빈 별이 열려 예전과 같은 별점으로도 완독할 수 있다", async () => {
    await renderRating(REREADING);
    const patch = spyOnPatch({ status: "READ", rating: 4 });

    fireEvent.click(button("다 읽었어요"));
    expect(screen.getAllByRole("radiogroup")).toHaveLength(1);
    expect(screen.queryByRole("radio", { checked: true })).toBeNull();
    fireEvent.click(star(4));

    await waitFor(() =>
      expect(patch.mock.calls).toEqual([
        ["/api/my-book/7", { status: "READ", rating: 4 }],
      ]),
    );
  });

  it("별점 그대로 완독하면 상태만 보내고 예전 별점이 남는다", async () => {
    await renderRating(REREADING);
    const patch = spyOnPatch({ status: "READ", rating: 4 });

    fireEvent.click(button("다 읽었어요"));
    fireEvent.click(button("별점 그대로 완독"));

    await waitFor(() =>
      expect(patch.mock.calls).toEqual([
        ["/api/my-book/7", { status: "READ" }],
      ]),
    );
    expect(star(4).getAttribute("aria-checked")).toBe("true");
  });
});

it("완독한 책의 별점을 지우면 별점만 지우고 완독은 남는다", async () => {
  await renderRating({ rating: 4 });
  const patch = spyOnPatch({ rating: 0 });

  fireEvent.click(button("별점 지우기"));

  await waitFor(() =>
    expect(patch.mock.calls).toEqual([["/api/my-book/7", { rating: 0 }]]),
  );
  expect(screen.queryByRole("button", { name: "다 읽었어요" })).toBeNull();
});
```

- [x] **Step 2: 실패를 확인한다**

Run: `npx vitest run src/features/update-my-book`
Expected: "다 읽었어요"를 찾는 테스트가 FAIL. "완독한 책의 별점을 지우면…"은 지금도 PASS다(있던 동작을 지키는 테스트).

- [x] **Step 3: `RateMyBook`을 고친다**

별을 한 자리에서만 그려야 상태가 바뀌어도 포커스가 남는다. 나머지는 이 구조를 따른다.

```tsx
const isRead = myBook.status === MY_BOOK_STATUS.READ;
const isAsking = isOpen && !isRead;

// 1. isRead || isAsking || myBook.rating > 0  → RatingInput (이 한 자리에서만 그린다)
//    value는 isAsking이면 0, 아니면 myBook.rating
//    onChange는 isAsking이면 { status: READ, rating }, 아니면 { rating }
// 2. isAsking                                 → "별점 없이 완독"(예전 별점이 있으면 "별점 그대로 완독"), "취소"
// 3. !isRead && !isOpen                        → "다 읽었어요"
// 4. 오류 문구 (지금 그대로)
```

- 열린 상태는 `isOpen && isRead && isSuccess`인 렌더에서 끈다. `onSuccess`에서 끄면 완독이 화면에 그려지기 전에 꺼질 수 있고, 그 사이 별이 사라졌다 생기면서 포커스를 잃는다.
- 열 때와 닫을 때는 `flushSync`로 state를 바꾼 뒤 바로 포커스를 옮긴다. `useEffect`로 옮기면 저장에 실패해 별이 다시 열릴 때도 포커스를 빼앗는다.
- "별점 없이 완독"은 보내기 전에 별로 포커스를 옮긴다. 누른 버튼이 곧 사라진다.
- 닫을 때 `reset()`을 불러 오류를 지운다. Esc는 이 컴포넌트의 바깥 요소에서 `isAsking`일 때만 받는다.
- 두 버튼은 별 아래 한 줄에 두고, 글자가 별의 왼쪽 끝과 맞게 여백만큼 당긴다. "다 읽었어요"는 `self-start`다.
- 컴포넌트 주석의 "다 읽은 책에만 묻는다"를 새 동작에 맞게 고친다.

- [x] **Step 4: 통과를 확인한다**

Run: `npx vitest run src/features/update-my-book src/views/my-book-detail-view.test.tsx`
Expected: PASS

- [x] **Step 5: 커밋한다**

```bash
git add -- src/features/update-my-book
git commit -m "(features/update-my-book): ✨ 서재 상세에서 완독하고 별점을 한 번에 매김"
```

---

### Task 3: 문서와 화면 확인

**Files:**
- Modify: `DESIGN.md`("별점 고르기", "다 읽은 책" 항목) · `docs/spec-my-book-shelf-actions.md`(T6의 도메인 규칙과 수용 기준, 확인 목록)
- Add: `docs/superpowers/specs/2026-12-29-finish-my-book-design.md` · `docs/superpowers/plans/2026-12-29-finish-my-book.md`

- [x] **Step 1: `DESIGN.md`를 고친다**

"별점 고르기"의 "다 읽은 책에만 묻고"를 "다 읽은 책과 '다 읽었어요'를 누른 책에만 묻고"로 바꾸고, 다음을 더한다: 별을 누르면 완독과 별점을 함께 저장하고, 별점을 지워도 완독은 남는다.

- [x] **Step 2: `docs/spec-my-book-shelf-actions.md`를 고친다**

완독에서 벗어나면 `rating`을 0으로 지운다는 세 곳(규칙, 수용 기준, 확인 목록)을 "매긴 별점은 상태가 바뀌어도 남는다"로 바꾼다. "상태가 `READ`일 때만 `Rating`이 나타난다"도 새 동작에 맞춘다.

- [x] **Step 3: 전체 검사와 빌드를 차례로 돌린다**

Run: `npm run check`, 이어서 `npm run build`
Expected: 구조, 타입, 린트, 테스트가 모두 통과하고 빌드가 끝난다

- [x] **Step 4: 브라우저에서 본다**

서버 응답을 흉내 내고 쓰기 요청을 막은 채 `/library/[id]`를 1280px, 375px, 다크 모드로 연다. 사용자의 실제 책 상태는 바꾸지 않는다.

| 볼 것 | 기대하는 모습 |
|---|---|
| 읽는 중, 읽고 싶음, 다시 읽는 책 | "다 읽었어요"가 진행 바(다시 읽는 책은 예전 별) 아래 왼쪽에 있다 |
| 별을 열고 닫기 | 제목과 진행 바는 움직이지 않는다. 누른 자리 아래로만 늘어나고, 1280px에서 아래 구역이 밀리는 폭은 40px을 넘지 않는다 |
| 키보드만으로 완독 | Enter, 화살표, Enter로 끝나고 포커스 테두리가 늘 보인다 |
| 375px | 넘치지 않고, 별과 버튼의 높이가 44px이다 |
| 저장 실패 | 별이 열린 채 아래에 이유가 보인다 |

- [x] **Step 5: 커밋한다**

```bash
git add -- DESIGN.md docs/superpowers/specs/2026-12-29-finish-my-book-design.md docs/superpowers/plans/2026-12-29-finish-my-book.md
git commit -m "(docs): 📝 완독하고 별점 매기기의 설계와 규칙 반영"
```

`docs/spec-*.md`는 이 저장소에서 커밋하지 않는 파일이라(`.git/info/exclude`) 고치기만 한다.

## 끝난 뒤 알릴 것

- 실제 백엔드에서 완독한 뒤 새로고침해도 상태, 별점, 완독 횟수가 맞는지는 사용자가 확인해야 한다. 완독 횟수는 되돌릴 수 없으므로 시험용 책으로 한다.
- 열린 별점 PR(https://github.com/lsw0604/book-habit-nextjs/pull/5)에 이 커밋을 올릴지, 설명을 고칠지는 사용자가 정한다.
