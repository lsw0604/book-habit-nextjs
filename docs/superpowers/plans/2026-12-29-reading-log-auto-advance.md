# 독서 기록 창 자동 포커스 이동 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 독서 기록 창에서 날짜·시작 시각·종료 시각을 다 치면 다음 칸으로 포커스가 넘어가게 한다.

**Architecture:** 공용 부품 `InputTimepicker`·`InputDatepicker`에 선택 prop `onComplete?: () => void`를 더한다.
부품은 "다 입력됐다"만 알리고, 어디로 갈지는 `SaveReadingLogForm`이 react-hook-form의 `setFocus`로 정한다.

**Tech Stack:** React 19, react-hook-form, Vitest + Testing Library(jsdom), TZ=Asia/Seoul

**Spec:** `docs/superpowers/specs/2026-12-29-reading-log-auto-advance-design.md`

## Global Constraints

- 작업 브랜치는 `main`에서 새로 만든 `feature/reading-log-auto-advance`. 시작 전에
  `git switch -c feature/reading-log-auto-advance` 후 스펙과 이 계획 파일을 경로 지정으로 먼저 커밋한다.
  `book-history-form` 브랜치는 건드리지 않는다. `docs/portfolio-review.md`는 커밋하지 않는다(로컬 전용).
- `onComplete`는 선택 prop이다. 넘기지 않는 화면(회원가입 `register-form.tsx`, `views/input-demo-*`)은 동작이 그대로여야 한다.
- 화살표 키(←/→/↑/↓), Backspace·Delete 동작은 바꾸지 않는다.
- 달력에서 날짜를 고른 경우에는 `onComplete`를 부르지 않는다.
- 쪽 칸·메모 칸의 동작(Tab 이동, Enter 저장)은 바꾸지 않는다.
- 커밋 메시지 형식: `(<경로>): <gitmoji> <한국어 요약>` (예: `(shared/ui/input-timepicker): ✨ …`).
- 테스트는 대상 옆에 두고 `index.ts`에서 재노출하지 않는다. 주석·문구는 "~다"체 한국어로, 기존 파일 톤에 맞춘다.
- 끝내기 전에 `npm run check` 통과. 실패하면 출력을 그대로 보고하고, 통과시키려고 규칙·허용 목록을 고치지 않는다.

## Review Focus

1. 이미 꽉 찬 날짜 칸(기본값 오늘, 수정 모드의 기존 날짜)을 제자리에서 고칠 때 튕겨 나가면 안 된다 → Task 2 테스트.
2. 범위 밖·없는 날짜(미래, 2월 31일)에서 넘어가면 오류를 못 본다 → Task 2 테스트.
3. 시 칸만 다 쳤거나 Backspace로 지웠을 때 다음 칸으로 넘어가면 안 된다 → Task 1 테스트.
4. `onComplete`가 없는 기존 화면에서 분을 다 치면 예전처럼 시 칸으로 돌아가야 한다 → Task 1 테스트.
5. 시작 쪽으로 넘어갔을 때 미리 들어 있는 쪽 뒤에 숫자가 붙으면 안 된다(전체 선택돼 있어야 한다) → Task 3 테스트.

---

### Task 1: `InputTimepicker`에 `onComplete`

**Files:**
- Modify: `src/shared/ui/input-timepicker/ui/time-input.tsx`
- Modify: `src/shared/ui/input-timepicker/ui/index.tsx`
- Test: `src/shared/ui/input-timepicker/ui/input-timepicker.test.tsx` (새 파일)

**Interfaces:**
- Produces: `InputTimepickerProps.onComplete?: () => void` — 마지막 칸(분, `showSeconds`면 초)의 두 번째 숫자를 친 뒤 호출.
- 내부: `TimeInputProps.onFilled?: () => void` — 두 번째 숫자를 친 뒤 호출. 없으면 지금처럼 `onRightFocus`를 부른다.
  `ArrowRight`는 계속 `onRightFocus`만 부른다.

- [ ] **Step 1: 실패하는 테스트 작성**

값을 상태로 들고 있는 작은 래퍼(`useState<Date | undefined>`)로 `InputTimepicker`를 렌더한다(`label="시작 시각"`).
시 칸은 `screen.getByLabelText("시작 시각")`, 분 칸은 `screen.getByLabelText("분")`. 키 입력은 기존 폼 테스트처럼
`fireEvent.focus` 후 `fireEvent.keyDown(el, { key: "2" })`.

```tsx
it("분까지 다 치면 onComplete를 한 번 부른다", () => {
  // 시 "2","1" → 분 "3","0"
  expect(onComplete).toHaveBeenCalledTimes(1);
});

it("시만 다 치면 부르지 않고 분 칸으로 간다", () => {
  // 시 "2","1"
  expect(onComplete).not.toHaveBeenCalled();
  expect(document.activeElement).toBe(minuteInput);
});

it("분 칸에서 지우거나 오른쪽 화살표를 눌러도 부르지 않는다", () => {
  // 분 칸에 "3" 하나 → Backspace → ArrowRight
  expect(onComplete).not.toHaveBeenCalled();
  expect(document.activeElement).toBe(hourInput); // →는 예전처럼 시로 돈다
});

it("onComplete가 없으면 분을 다 친 뒤 예전처럼 시 칸으로 돌아간다", () => {
  // onComplete 없이 렌더, 시 "2","1" → 분 "3","0"
  expect(document.activeElement).toBe(hourInput);
});
```

- [ ] **Step 2: 실패 확인**

Run: `npx vitest run src/shared/ui/input-timepicker`
Expected: 첫 테스트가 FAIL(`onComplete` 0회 호출). 나머지 셋은 이미 통과할 수 있다.

- [ ] **Step 3: 구현**

`TimeInput`에 `onFilled` prop을 더하고, 두 번째 숫자 처리에서 `onRightFocus?.()` 대신 `(onFilled ?? onRightFocus)?.()`.
`InputTimepicker`는 `onComplete`를 받아 마지막 칸의 `onFilled`로 넘긴다:
분 칸은 `showSeconds`가 아니면 `onComplete`(없으면 `undefined` → 기존 동작), `showSeconds`면 초 칸이 그 역할을 한다.
prop 주석에 "마지막 칸까지 다 치면 부른다. 다음 칸으로 옮기는 일은 호출부가 한다"를 남긴다.

- [ ] **Step 4: 통과 확인**

Run: `npx vitest run src/shared/ui/input-timepicker src/features/save-reading-log`
Expected: 모두 PASS

- [ ] **Step 5: 커밋**

```bash
git add src/shared/ui/input-timepicker
git commit -m "(shared/ui/input-timepicker): ✨ 마지막 칸까지 다 치면 알릴 수 있게 함"
```

---

### Task 2: `InputDatepicker`에 `onComplete`

**Files:**
- Modify: `src/shared/ui/input-datepicker/hooks/useInputDatepicker.ts`
- Modify: `src/shared/ui/input-datepicker/ui/index.tsx`
- Test: `src/shared/ui/input-datepicker/ui/input-datepicker.test.tsx` (새 파일)

**Interfaces:**
- Produces: `InputDatepickerProps.onComplete?: () => void`, `UseInputDatepickerProps.onComplete?: () => void`.
- 규칙: `handleInputChange`에서 바뀌기 전 `countDigits(dateStr) < 8`이고 바뀐 뒤 `newDate`가 생겼을 때만 호출한다.
  `notifyChange` 뒤에 부른다(값이 폼에 먼저 들어간 다음 포커스가 옮겨지게). `handleCalendarSelect`에서는 부르지 않는다.

- [ ] **Step 1: 실패하는 테스트 작성**

상태 래퍼로 렌더한다(`label="날짜"`, `toDate={new Date(2026, 11, 29)}`). 입력은 `fireEvent.change(input, { target: { value } })`
(기존 폼 테스트와 같은 방식). 입력칸은 `screen.getByLabelText("날짜")`.

```tsx
it("빈 칸에 올바른 8자리를 치면 onComplete를 부른다", () => {
  // "20261225"
  expect(onComplete).toHaveBeenCalledTimes(1);
});

it.each(["2026122", "20261230", "20260231"])(
  "%s처럼 덜 찼거나 미래·없는 날짜면 부르지 않는다",
  (value) => { expect(onComplete).not.toHaveBeenCalled(); },
);

it("꽉 찬 칸을 제자리에서 고치면 부르지 않는다", () => {
  // 초기값 new Date(2026, 0, 3) → "20260104"
  expect(onComplete).not.toHaveBeenCalled();
});

it("꽉 찬 칸을 지우고 같은 날짜를 다시 치면 부른다", () => {
  // 초기값 new Date(2026, 0, 3) → "2026010" → "20260103"
  expect(onComplete).toHaveBeenCalledTimes(1);
});
```

- [ ] **Step 2: 실패 확인**

Run: `npx vitest run src/shared/ui/input-datepicker`
Expected: "부른다" 테스트 두 개가 FAIL.

- [ ] **Step 3: 구현**

훅 인자에 `onComplete`를 더하고 `InputDatepicker`가 그대로 넘긴다. 위 Interfaces 규칙대로 `handleInputChange`에서 부른다.
"이미 꽉 찬 칸을 고칠 때는 넘기지 않는다 — 고치던 사람이 칸 밖으로 튕겨 나간다"는 이유를 주석으로 남긴다.

- [ ] **Step 4: 통과 확인**

Run: `npx vitest run src/shared/ui/input-datepicker src/features/save-reading-log src/features/register`
Expected: 모두 PASS

- [ ] **Step 5: 커밋**

```bash
git add src/shared/ui/input-datepicker
git commit -m "(shared/ui/input-datepicker): ✨ 날짜를 다 치면 알릴 수 있게 함"
```

---

### Task 3: 독서 기록 폼 연결

**Files:**
- Modify: `src/features/save-reading-log/ui/save-reading-log-form.tsx`
- Test: `src/features/save-reading-log/ui/save-reading-log-form.test.tsx`

**Interfaces:**
- Consumes: Task 1의 `InputTimepicker` `onComplete`, Task 2의 `InputDatepicker` `onComplete`.
- `useSaveReadingLogForm()`의 반환값에서 `setFocus`를 꺼내 쓴다:
  날짜 → `setFocus("startTime")`, 시작 시각 → `setFocus("endTime")`,
  종료 시각 → `setFocus("startPage", { shouldSelect: true })`.

- [ ] **Step 1: 실패하는 테스트 작성**

기존 `renderForm()`(새 기록, `currentPage: 120`)을 쓴다. `describe("다 친 칸에서 다음 칸으로")` 안에:

```tsx
it("날짜를 다 치면 시작 시각의 시 칸으로 간다", () => {
  // 날짜 칸(기본값 오늘)을 "2026010"으로 한 번 덜 채운 뒤 "20260102" — 실행일과 상관없는 지난 날짜
  expect(document.activeElement).toBe(screen.getByLabelText("시작 시각"));
});

it("시작 시각을 다 치면 종료 시각의 시 칸으로 간다", () => {
  // 시작 시각: 시 "2","1" → 분(getAllByLabelText("분")[0]) "3","0"
  expect(document.activeElement).toBe(screen.getByLabelText("종료 시각"));
});

it("종료 시각을 다 치면 시작 쪽으로 가고 미리 든 쪽이 선택돼 있다", () => {
  // 종료 시각: 시 "2","2" → 분(getAllByLabelText("분")[1]) "1","0"
  const startPage = screen.getByRole<HTMLInputElement>("textbox", { name: "시작 쪽" });
  expect(document.activeElement).toBe(startPage);
  expect([startPage.selectionStart, startPage.selectionEnd]).toEqual([0, "120".length]);
});
```

- [ ] **Step 2: 실패 확인**

Run: `npx vitest run src/features/save-reading-log/ui`
Expected: 새 테스트 세 개 FAIL(포커스가 그대로).

- [ ] **Step 3: 구현**

위 Interfaces대로 세 `Controller`에 `onComplete`를 넘긴다. 쪽 칸·메모는 건드리지 않는다.

- [ ] **Step 4: 통과 확인**

Run: `npx vitest run src/features/save-reading-log`
Expected: 모두 PASS

- [ ] **Step 5: 전체 검사**

Run: `npm run check`
Expected: 타입·린트·구조·테스트 모두 통과

- [ ] **Step 6: 커밋**

```bash
git add src/features/save-reading-log/ui
git commit -m "(features/save-reading-log): ✨ 날짜와 시각을 다 치면 다음 칸으로 넘어감"
```
