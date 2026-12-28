/**
 * `Dialog`와 `AlertDialog`가 함께 쓰는 껍데기(DESIGN.md ④ AlertDialog).
 *
 * 둘은 닫히는 방식과 역할(`role`)만 다르고 생김새는 같다. 클래스를 각자 들고 있으면
 * 한쪽만 고쳤을 때 창마다 모양이 조용히 갈라진다.
 */

export const modalOverlayClassName = [
  "fixed inset-0 isolate z-40 bg-backdrop",
  "transition-opacity duration-200 ease-out motion-reduce:transition-none",
  "data-[starting-style]:opacity-0 data-[ending-style]:opacity-0",
].join(" ");

/**
 * 모바일은 바텀 시트, `sm`↑는 중앙 다이얼로그.
 *
 * 화면 폭을 JS(`useMediaQuery`)로 읽지 않고 `sm:` 브레이크포인트로 가르는 이유는
 * 첫 프레임 때문이다 — JS로 읽으면 값이 확정되기 전에 한 프레임이 그려져 등장
 * 방향이 튄다. CSS는 그 문제 자체가 없다.
 *
 * Tailwind v4는 translate·scale을 각각 CSS 변수로 합성하므로, 중앙 정렬용
 * `-translate-1/2`와 등장 애니메이션용 변위가 같은 `transform`에서 충돌하지 않는다.
 */
export const modalPopupClassName = [
  "fixed z-40 flex flex-col gap-4 border border-border bg-background p-4 text-foreground shadow-elevation-4 outline-none md:p-6 dark:bg-card",
  "transition-all duration-200 ease-out motion-reduce:transition-none",
  // 모바일: 하단에 붙어 아래에서 올라온다. safe-area는 ⑤ 규정.
  "inset-x-0 bottom-0 max-h-[85dvh] overflow-y-auto rounded-t-2xl pb-[max(1rem,env(safe-area-inset-bottom))]",
  "data-[starting-style]:translate-y-full data-[starting-style]:opacity-0",
  "data-[ending-style]:translate-y-full data-[ending-style]:opacity-0",
  // sm↑: 화면 중앙에 떠오른다.
  "sm:inset-x-auto sm:top-1/2 sm:bottom-auto sm:left-1/2 sm:w-[calc(100%-2rem)] sm:max-w-md",
  "sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl sm:pb-6",
  "sm:data-[starting-style]:translate-y-[calc(-50%+0.5rem)] sm:data-[starting-style]:scale-96",
  "sm:data-[ending-style]:translate-y-[calc(-50%+0.5rem)] sm:data-[ending-style]:scale-96",
].join(" ");

export const modalHeaderClassName = "flex flex-col gap-1";

export const modalTitleClassName =
  "text-xl leading-[1.35] font-semibold text-title";

export const modalDescriptionClassName =
  "text-sm leading-normal text-muted-foreground";

/**
 * DOM 순서는 취소 → 실행이고 `flex-col-reverse`를 쓴다. 키보드·스크린리더가 취소를
 * 먼저 만나고, 좁은 화면에서는 실행 버튼이 위로 쌓인다.
 */
export const modalFooterClassName =
  "flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end";
