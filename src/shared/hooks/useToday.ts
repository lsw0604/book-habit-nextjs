"use client";

import { startOfDay } from "date-fns";
import { useMemo, useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};

/**
 * 자정 기준 타임스탬프.
 *
 * `useSyncExternalStore`는 렌더마다 스냅샷을 읽어 `Object.is`로 비교하므로,
 * 하루 동안 같은 값이 나와야 무한 루프에 빠지지 않는다.
 *
 * 구독(`noopSubscribe`)이 아무것도 알려주지 않으므로 **자정이 지나도 스스로
 * 갱신되지는 않는다.** 다른 이유로 리렌더가 일어날 때 비로소 새 값을 읽는다.
 * 자정을 넘겨 열어둔 화면에서 오늘 표시를 갱신하려면 타이머로 구독을
 * 구현해야 한다.
 */
const getTodaySnapshot = () => startOfDay(new Date()).getTime();

/** 서버 스냅샷은 항상 null이라 하이드레이션 불일치가 없다. */
const getServerTodaySnapshot = (): number | null => null;

/**
 * '오늘'은 클라이언트에서만 확정한다. 서버와 하이드레이션 첫 렌더에서는 `null`이다.
 *
 * Next.js는 "use client" 컴포넌트도 서버에서 프리렌더한다. 서버 타임존(보통
 * UTC)과 브라우저 타임존(예: Asia/Seoul, +9)이 다르면 하루가 어긋난다.
 * 서버·클라이언트 첫 렌더가 똑같이 null이면 그 창구가 닫히고, 오늘 표시는
 * 하이드레이션 직후에 붙는다. `login-form.tsx`가 쓰는 방식과 같다.
 */
export const useToday = (): Date | null => {
  const todayMs = useSyncExternalStore(
    noopSubscribe,
    getTodaySnapshot,
    getServerTodaySnapshot,
  );

  return useMemo(
    () => (todayMs === null ? null : new Date(todayMs)),
    [todayMs],
  );
};
