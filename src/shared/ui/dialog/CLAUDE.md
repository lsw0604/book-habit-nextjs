# shared/ui/dialog

화면 위에 뜨는 창이다. 모양의 정본은 `DESIGN.md`의 Dialog · AlertDialog 절과 "이 저장소의 규칙"의
**창** 항목이고, 수치는 `docs/design-components.yaml`의 `dialog` · `alert-dialog` · `dialog-dark`다.

| 파일 | 내용 |
|---|---|
| `dialog.tsx` | 보기·입력용 창(`Dialog` · `DialogContent` · `DialogHeader` · `DialogBody` · `DialogForm` …)과 `useDialogCloseLock` |
| `alert-dialog.tsx` | 되돌릴 수 없는 동작의 확인 창(`AlertDialog` · `AlertDialogAction` · `AlertDialogCancel` …) |
| `modal-shell.ts` | 두 창이 함께 쓰는 딤·본체·머리·바닥 클래스 |

## 어느 것을 쓰나

- 되돌릴 수 없고 잃을 내용이 있는 동작의 확인 → `AlertDialog`. 바깥을 눌러도 닫히지 않고 ESC로는 닫힌다.
- 고르기·입력 → `Dialog`. 바깥을 누르면 닫힌다. **입력 폼을 담으면 `disablePointerDismissal`을 켠다.**
  거기서 딤 클릭은 '취소'가 아니라 '쓰던 내용 버리기'가 된다.

## 창의 짜임

```tsx
<DialogContent>
  <DialogHeader>…</DialogHeader>     {/* 늘 보인다 */}
  <DialogForm onSubmit={…}>          {/* 입력 폼이 아니면 빼고 아래 둘을 바로 둔다 */}
    <DialogBody>…입력칸…</DialogBody> {/* 이 칸만 스크롤된다 */}
    {errors.root && <FieldError />}  {/* 늘 보인다 */}
    <DialogFooter>…</DialogFooter>   {/* 늘 보인다 */}
  </DialogForm>
</DialogContent>
```

- 창 높이는 `max-h-[85dvh]`이고, 넘치면 `DialogBody`만 줄어 스크롤된다. 저장 버튼이 화면 밖으로 밀려나지 않는다.
- 다만 `DialogBody`는 96px(입력칸 하나 남짓)보다 줄지 않는다. 가로로 눕힌 휴대폰처럼 창이 아주 낮으면
  그때는 창 전체가 스크롤된다. 내용이 96px보다 짧으면 내용 높이까지만 잡는다(JS로 잰다).
- 스크롤바 자리를 늘 비워 둔다(`scrollbar-gutter: stable`). 스크롤바가 자리를 차지하는 환경에서 오류로
  내용이 넘칠 때마다 칸 폭이 바뀌지 않는다. 대신 그 환경에서는 오른쪽에 스크롤바 폭만큼 빈자리가 있다.
- 폼은 그냥 `<form>`이 아니라 `DialogForm`이다. 그냥 `<form>`은 창 높이에 맞춰 줄지 않아 본문이 스크롤되지
  않고 창 전체가 스크롤된다(본체의 `overflow-y-auto`는 이때를 위한 대비다).
- `DialogBody`의 `className`은 스크롤 칸이 아니라 안쪽 내용 상자에 붙는다(`flex flex-col gap-6` 등).
- 가려진 내용이 있는 쪽(위·아래)에만 구분선을 긋는다(`data-overflow-top` · `data-overflow-bottom`).
  스크롤과 `ResizeObserver`로 다시 잰다.
- 창 밖에 놓인 폼(`CreateReadingGoalForm`은 데모 화면에 그냥 놓인다)에서는 스크롤·넓히기·구분선을 걸지 않는다.
  창 안(`data-slot=dialog-content`)에서만 건다. 이유는 `modal-shell.ts`의 `modalBodyClassName` 주석.
- 입력칸이 없는 보기용 창은 아직 없다. 스크롤 칸 안에 포커스 받을 것이 없으면 키보드로 스크롤할 수 없으니,
  그런 창을 만들 때 `DialogBody`에 `tabIndex={0}`과 이름을 준다.

## 부품이 하는 일과 하지 않는 일

- 생김새는 `modal-shell.ts` 하나다. 두 창은 닫히는 방식과 `role`(`dialog` / `alertdialog`)만 다르다.
  클래스를 각자 들고 있으면 한쪽만 고쳤을 때 창마다 모양이 조용히 갈라진다.
- 좁은 화면에서는 바텀 시트, `sm`↑에서는 가운데 창이다. 이 분기는 JS가 아니라 `sm:`으로 한다.
  화면 폭을 JS로 읽으면 값이 정해지기 전의 한 프레임이 그려져 나타나는 방향이 튄다.
- 바닥(`*Footer`)의 DOM 순서는 취소 → 실행이고 `flex-col-reverse`로 그린다. 키보드와 스크린리더는 취소를
  먼저 만나고, 좁은 화면에서는 실행 버튼이 위에 쌓인다.
- **`AlertDialogAction`은 창을 닫지 않는다.** 뮤테이션이 실패하면 창이 열린 채 오류를 보여야 한다.
  닫는 시점은 호출부가 정한다. `AlertDialogCancel`은 닫는다.
- **저장 중 닫힘 막기**는 창마다 방법이 다르다.
  - `Dialog`: 안에 담긴 폼이 `useDialogCloseLock(isPending)`을 부른다. 여닫음은 창을 담은 쪽이, 저장 상태는
    폼이 갖고 있어 창이 둘을 잇는다. 잠긴 동안 ESC·딤·`DialogClose`가 막히고, 호출부가 `open`을 바꿔
    닫는 것은 막지 않는다. `Dialog` 밖에서 부르면 아무 일도 하지 않는다.
  - `AlertDialog`: 삭제 창은 뮤테이션과 창을 한 컴포넌트가 함께 가지므로 `onOpenChange`에서
    `!isPending`일 때만 닫는다(`docs/feature-recipe.md` 6장). 잠금 훅이 없다.
- 창 안에서 여는 `Popover`는 `DialogContent`의 `data-slot="dialog-portal"`을 보고 창 위로 올라온다
  (`popover.tsx`). `AlertDialog`의 포털은 `alert-dialog-portal`이라 그 안에서 연 Popover는 창 밑에 깔린다.
  아직 그런 화면이 없다. 생기면 `popover.tsx`의 선택자에 함께 넣는다.
- 전환의 시작·끝은 `data-[starting-style]` · `data-[ending-style]`로 잡는다. `data-closed`는 닫혀 **있는**
  상태라 열릴 때 붙지 않아, 시작점으로 쓰면 전환 없이 바로 그려진다.

## `shadcn add dialog` · `shadcn add alert-dialog`로 다시 설치할 때

설치 경로가 `src/shared/ui`라서 이 폴더를 덮어쓰지 않고 `src/shared/ui/dialog.tsx`나
`src/shared/ui/alert-dialog.tsx`를 새로 만든다. 특히 `dialog.tsx`가 생기면 `shared/ui/index.ts`의
`export * from "./dialog"`가 이 폴더보다 그 파일을 먼저 찾아, 고친 창 대신 원본이 조용히 쓰인다.
다시 설치했으면 새 파일과 이 폴더의 파일을 비교해 필요한 것만 옮기고 새 파일은 지운다. 되살려야 하는 것:

- import: 생성기가 `from "cn"`으로 뽑는다(없는 패키지). `@/shared/lib/utils`로 고친다.
- 클래스는 `modal-shell.ts`에서 가져온다. 생성기의 `data-open:animate-in`(키프레임) 대신 transition이다.
- `Dialog`의 `useDialogCloseLock`과 그 컨텍스트, `DialogContent`의 `data-slot="dialog-portal"`.
- `AlertDialogAction`이 닫기를 겸하지 않는 것, `AlertDialogCancel`의 `secondary` 기본값.
- `AlertDialogMedia`와 `size`는 쓰지 않아 지웠다.
