import type { ReactNode } from "react";

import { BackButton } from "./_shell/back-button";

/**
 * 로그인·회원가입처럼 세션이 아직 없는 화면들의 그룹.
 *
 * `(main)`과 달리 `cookies()`를 호출하지 않는다. 그래서 이 그룹은 정적으로
 * 프리렌더되고, 로그아웃 상태 방문자가 가장 먼저 보는 화면이 빠르게 뜬다.
 * 세션 프리페치를 여기 넣으면 그 이점이 사라지므로 넣지 않는다.
 */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <header className="p-4">
        <BackButton />
      </header>
      {/*
       * min-h-0이 없으면 flex 아이템은 기본적으로 내용보다 작아지지 않는다
       * (min-height: auto). 그러면 overflow-y-auto가 있어도 이 영역이 내용에
       * 맞춰 커져버려 바깥(h-dvh + overflow-hidden)이 대신 잘려나간다.
       * min-h-0을 줘야 내용이 넘칠 때 헤더·스페이서는 고정된 채 이 영역만 스크롤된다.
       *
       * 중앙 정렬은 items-center/justify-center가 아니라 자식의 m-auto로 한다.
       * items-center는 내용이 커지면 위아래로 대칭 넘치는데, 위로 넘친 부분이
       * 스크롤해도 안 보이는 경우가 있다(centered overflow). auto margin은
       * 절대 음수가 안 되고 0으로 줄어들 뿐이라, 넘치면 그냥 위에서부터
       * 정렬되고 스크롤로 전부 도달할 수 있다.
       */}
      <main className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        <div className="m-auto w-full max-w-sm">{children}</div>
      </main>
      {/* 헤더와 같은 크기의 투명 스페이서. 이게 없으면 main이 헤더 높이의 절반만큼 아래로 치우쳐 중앙 정렬된다. */}
      <div className="p-4" aria-hidden="true">
        <div className="size-11" />
      </div>
    </div>
  );
}
