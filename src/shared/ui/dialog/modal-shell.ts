/** `Dialog`와 `AlertDialog`가 함께 쓰는 껍데기. 왜 함께 쓰는지는 이 폴더의 CLAUDE.md. */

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
  "fixed z-40 flex flex-col gap-4 bg-popover p-6 text-foreground shadow-overlay outline-none",
  "transition-all duration-200 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none",
  // 모바일: 하단에 붙어 아래에서 올라온다. 아래 여백에 safe-area를 더한다.
  "inset-x-0 bottom-0 max-h-[85dvh] overflow-y-auto rounded-t-3xl pb-[max(1.5rem,env(safe-area-inset-bottom))]",
  "data-[starting-style]:translate-y-full data-[starting-style]:opacity-0",
  "data-[ending-style]:translate-y-full data-[ending-style]:opacity-0",
  // sm↑: 화면 중앙에 떠오른다.
  "sm:inset-x-auto sm:top-1/2 sm:bottom-auto sm:left-1/2 sm:w-[calc(100%-2rem)] sm:max-w-105",
  "sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl sm:pb-6",
  "sm:data-[starting-style]:translate-y-[calc(-50%+0.5rem)] sm:data-[starting-style]:scale-96",
  "sm:data-[ending-style]:translate-y-[calc(-50%+0.5rem)] sm:data-[ending-style]:scale-96",
].join(" ");

export const modalHeaderClassName = "flex flex-col gap-1";

/**
 * 창 높이(`max-h-[85dvh]`)를 넘으면 이 칸만 줄고 스크롤된다(`min-h-0`).
 *
 * 창 안에서는 좌우를 창의 안쪽 여백만큼 넓혀(`-mx-6 px-6`) 위아래 구분선이 창 끝까지
 * 닿고, 안쪽 칸의 포커스 링(3px)이 스크롤 칸 가장자리에서 잘리지 않는다. 위아래
 * 여백(`py-1`)도 같은 이유다.
 *
 * 모두 창 안에서만 건다. 창 밖에 놓인 폼(독서 목표 만들기)에서 넓히면 화면 여백(16px)
 * 밖으로 삐져나가 가로 스크롤이 생기고, 넓히지 않고 스크롤 칸만 만들면 칸의 포커스
 * 링이 좌우에서 잘린다.
 *
 * 구분선은 가려진 내용이 있는 쪽에만 그린다. 늘 그리면 짧은 창에도 쓸모없는 선이
 * 생긴다. 색만 바꾸므로 선이 생겨도 내용이 1px 밀리지 않는다.
 *
 * `relative`가 있어야 안쪽의 `absolute` 요소(`sr-only` 등)가 이 칸에서 잘린다. 없으면
 * 그 요소의 기준이 창 본체가 되어, 스크롤로 가려진 아래쪽에 있을 때 본체까지 넘치게
 * 하고 창 전체에 스크롤이 하나 더 생긴다(검증 오류로 내용이 늘어난 독서 기록 창).
 */
export const modalBodyClassName = [
  // Tailwind는 소스에 그대로 적힌 이름만 CSS로 만든다. 접두사를 코드로 붙이지 않는다.
  "in-data-[slot=dialog-content]:relative",
  "in-data-[slot=dialog-content]:-mx-6 in-data-[slot=dialog-content]:min-h-0",
  "in-data-[slot=dialog-content]:overflow-y-auto in-data-[slot=dialog-content]:overscroll-contain",
  // 스크롤바가 자리를 차지하는 환경(Windows 등)에서 오류로 내용이 넘칠 때마다 칸 폭이 바뀌지 않게
  // 스크롤바 자리를 늘 비워 둔다. 화면 위에 겹쳐 뜨는 스크롤바(macOS·휴대폰)에서는 차이가 없다.
  "in-data-[slot=dialog-content]:[scrollbar-gutter:stable]",
  "in-data-[slot=dialog-content]:px-6 in-data-[slot=dialog-content]:py-1",
  "in-data-[slot=dialog-content]:border-y in-data-[slot=dialog-content]:border-transparent",
  "data-[overflow-top]:border-t-border data-[overflow-bottom]:border-b-border",
].join(" ");

/** 머리 아래에서 본문과 바닥을 담는 폼. 창 높이에 맞춰 줄어야(`min-h-0`) 본문이 스크롤된다. */
export const modalFormClassName = "flex min-h-0 flex-col gap-4";

export const modalTitleClassName =
  "text-xl leading-[1.4] font-semibold text-title";

export const modalDescriptionClassName =
  "text-sm leading-normal text-foreground-variant";

/**
 * DOM 순서는 취소 → 실행이고 `flex-col-reverse`를 쓴다. 키보드·스크린리더가 취소를
 * 먼저 만나고, 좁은 화면에서는 실행 버튼이 위로 쌓인다.
 */
export const modalFooterClassName =
  "flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end";
