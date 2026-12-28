# 처음부터 CQRS로 설계한 FSD — 예시: 팀 칸반 보드

> 이 문서는 book-habit이 아니라 **가상의 다른 프로젝트**로 "CQRS를 전제로 FSD를 짜면
> 어떤 모양이 되는가"를 보여주는 참고 자료다. 코드는 설계를 설명하기 위한 스케치이고
> 실행해 검증한 것은 아니다.
>
> 스택 가정: React + TanStack Query + axios + zod. 프레임워크(Next/Vite)는 무관하다.

---

## 1. 무엇을 CQRS라고 부를 것인가

폴더를 읽기/쓰기로 나누는 것만으로는 CQRS가 아니다. 이 문서는 아래 세 가지를 모두
만족하는 구조를 CQRS라고 부른다.

1. **모델이 다르다** — 쓰기 모델(커맨드 입력)과 읽기 모델(화면용 프로젝션)이 타입을 공유하지 않는다.
2. **커맨드는 읽기 모델을 돌려주지 않는다** — 성공/실패와 식별자 정도만 돌려준다.
3. **읽기 모델은 이벤트로 갱신된다** — 쓰기 쪽은 "무슨 일이 일어났다"만 알리고,
   읽기 쪽이 자기 캐시를 스스로 고친다.

3번이 핵심이다. 1·2번만 있으면 "잘 정리된 CRUD"이고, 3번이 있어야 쓰기 쪽이 읽기 쪽의
구조를 모르게 된다.

---

## 2. 예시 도메인

**TaskFlow** — 팀이 함께 쓰는 칸반 보드.

이 도메인을 고른 이유는 CQRS가 값을 하는 조건을 갖췄기 때문이다.

- **한 번의 쓰기가 여러 화면에 퍼진다** — 카드 하나를 옮기면 보드, 카드 상세, "내 할 일",
  활동 피드가 전부 바뀐다.
- **읽기 모델이 화면마다 다르다** — 보드는 컬럼별 카드 순서가 필요하고, "내 할 일"은
  여러 보드를 가로지르는 목록이 필요하다. 같은 "카드"지만 모양이 전혀 다르다.
- **남이 일으킨 변경도 반영해야 한다** — 동료가 옮긴 카드가 WebSocket으로 들어온다.
  내가 낸 커맨드와 **같은 경로로** 화면에 반영되어야 한다.

| 화면 | 읽기 모델 | 조회 |
|---|---|---|
| 보드 | `BoardView` — 컬럼 배열, 각 컬럼에 카드 요약이 순서대로 | `GET /boards/{id}` |
| 카드 상세 | `CardDetail` — 본문, 담당자, 체크리스트, 댓글 수 | `GET /cards/{id}` |
| 내 할 일 | `MyWorkItem[]` — 보드 이름·컬럼 이름이 미리 붙은 평평한 목록 | `GET /me/cards` |
| 활동 피드 | `ActivityEntry[]` — "누가 무엇을 했다" 문장 단위 | `GET /boards/{id}/activity` |

| 사용자 의도 | 커맨드 | 요청 |
|---|---|---|
| 카드를 만든다 | `CreateCard` | `POST /cards` |
| 카드를 옮긴다 | `MoveCard` | `POST /cards/{id}/move` |
| 담당자를 정한다 | `AssignCard` | `POST /cards/{id}/assign` |
| 카드를 보관한다 | `ArchiveCard` | `POST /cards/{id}/archive` |

커맨드가 `PATCH /cards/{id}`가 아니라 **의도 단위 엔드포인트**라는 점에 주목한다.
"카드를 수정했다"는 이벤트로 쓸 수 없다 — 읽기 쪽이 무엇이 바뀌었는지 알 수 없기 때문이다.

---

## 3. 레이어 매핑

```
app/        이벤트 버스 조립 — 프로젝터 등록, WebSocket 연결
views/      화면 조합. 읽기 모델을 구독하고 커맨드 UI를 배치한다
widgets/    읽기 + 쓰기를 한 블록으로 조립 (드래그 가능한 보드 등)
features/   ★ 쓰기 쪽 — 커맨드, 입력 검증, 폼·버튼 UI
entities/   ★ 읽기 쪽 — 읽기 모델, 조회, 프로젝터, 표시 UI
shared/     이벤트 계약, 버스, API 클라이언트, UI 프리미티브
```

FSD의 단방향 참조 규칙은 그대로다. CQRS가 추가하는 제약은 두 가지다.

- `features`는 **캐시를 모른다** — `useQueryClient`, queryKey를 import하지 않는다.
- `entities`는 **서버 상태를 바꾸지 않는다** — `POST`/`PATCH`/`DELETE`를 호출하지 않는다.

### 폴더 구조

```
src/
├─ shared/
│  ├─ contracts/
│  │  └─ events.ts              # 도메인 이벤트 카탈로그 (BE와 공유하는 계약)
│  ├─ lib/cqrs/
│  │  ├─ event-bus.ts           # 프로젝터 등록·적용·되돌리기
│  │  ├─ projector.ts           # Projector 인터페이스
│  │  └─ use-command.ts         # 커맨드 실행 훅
│  └─ api/                      # 클라이언트, 에러 정규화
│
├─ entities/                    # 읽기 쪽: 화면이 보는 모양 하나당 슬라이스 하나
│  ├─ board/
│  │  ├─ api/                   # get-board.ts, query-key.ts, board.dto.ts
│  │  ├─ model/
│  │  │  ├─ board.read-model.ts # BoardView
│  │  │  └─ board.projector.ts  # 이벤트 → 보드 캐시
│  │  ├─ ui/                    # board-column.tsx, card-tile.tsx (표시 전용)
│  │  └─ index.ts
│  ├─ card/                     # CardDetail + card.projector.ts
│  ├─ my-work/                  # MyWorkItem[] + my-work.projector.ts
│  └─ activity/                 # ActivityEntry[] + activity.projector.ts
│
├─ features/                    # 쓰기 쪽: 사용자 의도 하나당 슬라이스 하나
│  ├─ move-card/
│  │  ├─ api/move-card.ts       # POST 호출 — void 반환
│  │  ├─ model/
│  │  │  ├─ move-card.command.ts  # 커맨드 입력 스키마(zod)
│  │  │  └─ use-move-card.ts      # useCommand 조립
│  │  └─ index.ts               # UI 없음 — 드래그는 widget이 소유
│  ├─ create-card/              # + ui/create-card-form.tsx
│  ├─ assign-card/              # + ui/assignee-picker.tsx
│  └─ archive-card/             # + ui/archive-card-button.tsx
│
├─ widgets/
│  └─ kanban-board/             # entities/board 표시 + features/move-card 실행
├─ views/
│  └─ board-view.tsx
└─ app/
   └─ providers/cqrs-provider.tsx
```

**entities의 슬라이스 단위가 달라진다.** 일반 FSD는 `entities/card` 하나에 카드 관련을
전부 모으지만, 여기서는 `board`·`card`·`my-work`가 각각 "카드를 보는 서로 다른 방식"이다.
읽기 쪽 슬라이스는 도메인 명사가 아니라 **프로젝션** 단위다.

---

## 4. 계약: 도메인 이벤트

읽기와 쓰기가 공유하는 것은 이것 하나뿐이다.

```ts
// shared/contracts/events.ts
export type DomainEvent =
  | {
      type: "card/created";
      cardId: string;
      boardId: string;
      columnId: string;
      title: string;
      createdBy: string;
    }
  | {
      type: "card/moved";
      cardId: string;
      boardId: string;
      fromColumnId: string;
      toColumnId: string;
      toIndex: number;
    }
  | { type: "card/assigned"; cardId: string; boardId: string; assigneeId: string | null }
  | { type: "card/archived"; cardId: string; boardId: string };

export type EventOf<T extends DomainEvent["type"]> = Extract<DomainEvent, { type: T }>;
```

규칙:

- **과거형으로 이름 짓는다** — 이벤트는 요청이 아니라 이미 일어난 사실이다.
- **프로젝터가 조회 없이 캐시를 고칠 수 있을 만큼 싣는다** — `card/moved`에 `fromColumnId`가
  없으면 보드 프로젝터가 카드를 찾으려고 모든 컬럼을 뒤져야 한다.
- **카탈로그는 하나다** — 유니온 타입이라 프로젝터의 `switch`가 빠뜨린 이벤트를 컴파일러가 잡는다.

> **왜 `shared`인가** — 도메인 이름이 `shared`에 들어가는 것은 FSD 원칙에서 벗어난다.
> 하지만 이벤트를 `entities/card`에 두면 `entities/board`의 프로젝터가 옆 슬라이스를
> import해야 한다. 이벤트는 BE와 맺은 **API 계약**(WebSocket 페이로드와 같은 모양)이므로
> OpenAPI 생성 타입을 `shared/api`에 두는 것과 같은 근거로 여기에 둔다.
> 이 구조가 치르는 비용 중 하나다(9장).

---

## 5. 읽기 쪽 (entities)

### 읽기 모델과 조회

```ts
// entities/board/model/board.read-model.ts
export interface BoardView {
  id: string;
  name: string;
  columns: Array<{
    id: string;
    name: string;
    cards: Array<{ id: string; title: string; assigneeId: string | null }>;
  }>;
}
```

```ts
// entities/board/api/use-board.ts
export const useBoard = (boardId: string) =>
  useQuery<BoardView, APIError>({
    queryKey: boardQueryKeys.detail(boardId).queryKey,
    queryFn: () => getBoard(boardId).then(toBoardView),
  });
```

여기까지는 일반 FSD와 같다.

### 프로젝터

읽기 쪽에만 있는 새 부품이다. **이벤트를 받아 자기 슬라이스의 캐시만 고친다.**

```ts
// shared/lib/cqrs/projector.ts
export type Rollback = () => void;

export interface Projector {
  /** 캐시에 이벤트를 반영한다. 되돌릴 수 있으면 되돌리는 함수를 돌려준다. */
  apply(queryClient: QueryClient, event: DomainEvent): Rollback | void;
  /** 서버가 확정한 뒤 다시 받아올 쿼리. 낙관적 반영이 추정이었을 때 쓴다. */
  settle?(queryClient: QueryClient, event: DomainEvent): void;
}
```

```ts
// entities/board/model/board.projector.ts
export const boardProjector: Projector = {
  apply(queryClient, event) {
    switch (event.type) {
      case "card/moved": {
        const key = boardQueryKeys.detail(event.boardId).queryKey;
        const previous = queryClient.getQueryData<BoardView>(key);
        if (!previous) return; // 이 보드를 보고 있지 않다. 할 일이 없다.

        queryClient.setQueryData(key, moveCardInBoard(previous, event));
        return () => queryClient.setQueryData(key, previous);
      }

      case "card/archived": {
        const key = boardQueryKeys.detail(event.boardId).queryKey;
        const previous = queryClient.getQueryData<BoardView>(key);
        if (!previous) return;

        queryClient.setQueryData(key, removeCardFromBoard(previous, event.cardId));
        return () => queryClient.setQueryData(key, previous);
      }

      // card/created, card/assigned 생략
    }
  },
};
```

같은 이벤트를 다른 슬라이스는 자기 방식으로 해석한다.

```ts
// entities/activity/model/activity.projector.ts
export const activityProjector: Projector = {
  // 피드 문장("○○님이 카드를 옮겼습니다")은 서버가 만든다. 추정하지 않고 확정 후 다시 받는다.
  apply() {},
  settle(queryClient, event) {
    void queryClient.invalidateQueries({
      queryKey: activityQueryKeys.byBoard(event.boardId).queryKey,
    });
  },
};
```

```ts
// entities/my-work/model/my-work.projector.ts
export const myWorkProjector: Projector = {
  apply(queryClient, event) {
    if (event.type !== "card/archived") return;

    const key = myWorkQueryKeys.list.queryKey;
    const previous = queryClient.getQueryData<MyWorkItem[]>(key);
    if (!previous) return;

    queryClient.setQueryData(key, previous.filter((item) => item.cardId !== event.cardId));
    return () => queryClient.setQueryData(key, previous);
  },
  // 담당자가 바뀌면 "내 할 일"에 들어오거나 빠진다. 컬럼 이름 등이 필요해 다시 받는다.
  settle(queryClient, event) {
    if (event.type === "card/assigned" || event.type === "card/moved") {
      void queryClient.invalidateQueries({ queryKey: myWorkQueryKeys.list.queryKey });
    }
  },
};
```

프로젝터 세 개가 **서로를 모른다.** `entities/board`는 활동 피드가 있는지조차 모른다.
"낙관적으로 고칠지, 확정 후 다시 받을지"도 슬라이스마다 스스로 정한다.

`moveCardInBoard` 같은 함수는 `(이전 상태, 이벤트) → 다음 상태`인 순수 함수라
테스트하기 가장 쉬운 코드가 된다.

---

## 6. 쓰기 쪽 (features)

### 커맨드 실행 훅

```ts
// shared/lib/cqrs/use-command.ts
interface CommandOptions<TInput> {
  /** 서버에 의도를 전달한다. 읽기 모델을 돌려받지 않는다. */
  execute: (input: TInput) => Promise<void>;
  /** 이 커맨드가 성공하면 일어날 일. */
  toEvents: (input: TInput) => DomainEvent[];
}

export function useCommand<TInput>({ execute, toEvents }: CommandOptions<TInput>) {
  const bus = useEventBus();

  return useMutation<void, APIError, TInput, { rollback: Rollback }>({
    mutationFn: execute,
    // 응답을 기다리지 않고 먼저 반영한다.
    onMutate: (input) => ({ rollback: bus.apply(toEvents(input)) }),
    // 서버가 거절했다. 반영을 되돌린다.
    onError: (_error, _input, context) => context?.rollback(),
    // 성공·실패와 무관하게 추정으로 채운 부분을 서버 값으로 맞춘다.
    onSettled: (_data, _error, input) => bus.settle(toEvents(input)),
  });
}
```

### 커맨드 슬라이스

```ts
// features/move-card/model/move-card.command.ts
export const moveCardCommandSchema = z.object({
  cardId: z.string(),
  boardId: z.string(),
  fromColumnId: z.string(),
  toColumnId: z.string(),
  toIndex: z.number().int().min(0),
});

export type MoveCardCommand = z.infer<typeof moveCardCommandSchema>;
```

```ts
// features/move-card/api/move-card.ts
export const moveCard = ({ cardId, toColumnId, toIndex }: MoveCardCommand): Promise<void> =>
  apiClient.post(`/cards/${cardId}/move`, { toColumnId, toIndex });
```

```ts
// features/move-card/model/use-move-card.ts
export const useMoveCard = () =>
  useCommand<MoveCardCommand>({
    execute: moveCard,
    toEvents: (command) => [{ type: "card/moved", ...command }],
  });
```

이 슬라이스에는 `queryClient`도, queryKey도, `BoardView`도 없다. **보드 화면이 어떻게
생겼는지 전혀 모른다.** 내일 "타임라인 보기"가 추가돼도 이 파일은 바뀌지 않는다 —
`entities/timeline`이 `card/moved`를 듣는 프로젝터를 하나 등록하면 끝난다.

### 서버가 값을 정하는 커맨드

`CreateCard`는 ID를 서버가 만든다. 두 가지 방법이 있다.

- **클라이언트가 ID를 만든다**(UUID) — 커맨드가 `void`로 남고 낙관적 반영도 깔끔하다.
  처음부터 CQRS로 설계한다면 이쪽을 권한다.
- **커맨드가 `{ id }`만 돌려받는다** — 읽기 모델 전체가 아니라 식별자만. 낙관적 반영 없이
  `onSuccess`에서 이벤트를 만든다.

어느 쪽이든 **`CardDetail`을 응답으로 받아 캐시에 넣지 않는다**는 원칙은 같다.

---

## 7. 조립 (app)

```ts
// shared/lib/cqrs/event-bus.ts
export const createEventBus = (queryClient: QueryClient, projectors: Projector[]) => ({
  apply(events: DomainEvent[]): Rollback {
    const rollbacks = events.flatMap((event) =>
      projectors.map((projector) => projector.apply(queryClient, event)),
    );
    // 적용의 역순으로 되돌린다.
    return () => rollbacks.reverse().forEach((rollback) => rollback?.());
  },
  settle(events: DomainEvent[]) {
    events.forEach((event) =>
      projectors.forEach((projector) => projector.settle?.(queryClient, event)),
    );
  },
});
```

```tsx
// app/providers/cqrs-provider.tsx
const PROJECTORS = [boardProjector, cardProjector, myWorkProjector, activityProjector];

export function CqrsProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const bus = useMemo(() => createEventBus(queryClient, PROJECTORS), [queryClient]);

  // 동료가 일으킨 변경. 내 커맨드와 같은 프로젝터를 탄다.
  useEffect(
    () =>
      subscribeBoardSocket((event: DomainEvent) => {
        bus.apply([event]);
        bus.settle([event]);
      }),
    [bus],
  );

  return <EventBusContext value={bus}>{children}</EventBusContext>;
}
```

**"이 이벤트에 누가 반응하는가"는 이 파일의 `PROJECTORS` 배열 하나로 답한다.**
이벤트 구조의 고질병인 "emit에서 핸들러까지 따라갈 수 없다"를 등록 지점을 하나로
고정해서 막는다. 프로젝터를 다른 곳에서 등록하는 것은 금지다.

WebSocket이 붙는 순간 이 구조의 값이 드러난다. 내 드래그와 동료의 드래그가 **같은 코드
경로**로 화면에 반영된다. CRUD 구조였다면 뮤테이션의 `onSuccess`와 소켓 핸들러에 같은
캐시 조작이 두 번 쓰였을 것이다.

---

## 8. 한 시나리오 따라가기: 카드를 옮긴다

```
[widgets/kanban-board]  드래그 종료
        │  useMoveCard().mutate({ cardId, boardId, fromColumnId, toColumnId, toIndex })
        ▼
[features/move-card]    커맨드 → 이벤트 [{ type: "card/moved", ... }]
        │  onMutate: bus.apply(events)
        ▼
[shared/lib/cqrs]       등록된 프로젝터 전부에 전달
        ├─▶ [entities/board]     컬럼 배열에서 카드를 옮긴다        (즉시, rollback 보관)
        ├─▶ [entities/card]      상세의 columnId를 바꾼다           (즉시, rollback 보관)
        ├─▶ [entities/my-work]   apply 없음
        └─▶ [entities/activity]  apply 없음
        │
        │  POST /cards/{id}/move
        ▼
   ┌─ 성공 ─▶ bus.settle(events)
   │            ├─▶ my-work   invalidate (컬럼 이름이 바뀌었다)
   │            └─▶ activity  invalidate (새 피드 문장을 받아온다)
   │
   └─ 실패 ─▶ rollback() — board, card가 원래대로. 그 뒤 settle로 서버 값과 맞춘다
```

화면(`widgets/kanban-board`)은 `useBoard()`를 구독하고 있을 뿐이다. 카드가 움직이는 것은
위젯이 상태를 바꿔서가 아니라 **읽기 모델이 바뀌어서**다.

---

## 9. 규칙 요약

| # | 규칙 | 강제 방법 |
|---|---|---|
| 1 | `features`는 `useQueryClient`·queryKey를 import하지 않는다 | `no-restricted-imports` |
| 2 | `entities`는 `apiClient.post/patch/put/delete`를 호출하지 않는다 | `no-restricted-syntax` |
| 3 | 커맨드 함수의 반환 타입은 `Promise<void>` 또는 `Promise<{ id }>` | 코드 리뷰 / 타입 |
| 4 | 프로젝터는 자기 슬라이스의 queryKey만 건드린다 | 레이어 린트(옆 슬라이스 import 금지)로 자동 |
| 5 | 프로젝터 등록은 `app`의 한 파일에서만 | 코드 리뷰 |
| 6 | 이벤트는 과거형, 카탈로그는 유니온 하나 | 타입 |
| 7 | 읽기 모델과 커맨드 입력은 타입을 공유하지 않는다 | 레이어 린트로 자동 (entities는 features를 import 못 함) |

### 일반 FSD와 달라지는 판정

| 대상 | 일반 FSD (메소드 기준) | CQRS-FSD |
|---|---|---|
| 자유 텍스트 검색 | `features` (입력 UI가 있으므로) | 조회는 `entities/search-result`, 입력 UI는 `widgets` — 검색은 커맨드가 아니다 |
| 필터·정렬 폼 | 애매함 | `widgets`/`views` — 서버 상태를 바꾸지 않는다 |
| 좋아요 토글 | `features/like-toggle` 하나 | `features/like-card`, `features/unlike-card` — 의도가 둘이면 커맨드도 둘 (UI는 widget이 묶는다) |
| `entities/card` | 카드에 관한 모든 조회 | 카드 **상세 프로젝션** 하나만. 보드 위의 카드는 `entities/board` 소유 |

판정 기준이 "HTTP 메소드"에서 **"서버 상태를 바꾸려는 의도인가"**로 바뀌므로
검색·필터 같은 예외 조항이 필요 없어진다.

---

## 10. 비용 — 언제 쓰지 말아야 하는가

| 비용 | 내용 |
|---|---|
| **간접 참조** | `mutate()`에서 화면 변화까지 버스를 거친다. 등록 지점을 하나로 묶어도 "정의로 이동" 한 번에 닿지 않는다 |
| **이벤트 설계가 선행돼야 한다** | 이벤트에 무엇을 실을지 정하려면 모든 읽기 모델을 미리 알아야 한다. 화면이 계속 바뀌는 초기 제품에서는 이벤트를 자주 고치게 된다 |
| **BE 협조** | 의도 단위 엔드포인트, 클라이언트 생성 ID, 이벤트 스키마 공유가 필요하다. `PATCH /cards/{id}` 하나만 있는 BE 위에서는 FE가 diff를 보고 이벤트를 추측해야 한다 |
| **`shared`에 도메인 이름** | 4장에서 말한 대로 이벤트 카탈로그가 `shared`에 들어온다 |
| **추정과 실제의 차이** | 낙관적 반영은 서버 규칙(WIP 제한, 권한)을 모른 채 먼저 그린다. 거절되면 되돌아가는 화면이 보인다 |
| **보일러플레이트** | 커맨드 하나에 스키마·API·훅·이벤트·프로젝터 분기. 단순 CRUD 화면에서는 `useMutation` + `invalidateQueries` 세 줄이 하던 일이다 |

### 쓸 만한 경우

- 한 번의 쓰기가 **세 개 이상의 읽기 모델**에 퍼진다.
- **실시간 동기화**가 있다 — 서버 푸시와 로컬 커맨드가 같은 캐시를 고친다.
- 읽기 모델이 화면마다 **구조적으로 다르다**.
- 오프라인·재시도 큐가 필요하다 — 커맨드가 직렬화 가능한 값이라 큐에 넣기 쉽다.

### 쓰지 않는 편이 나은 경우

- 쓰기 하나가 목록 하나를 무효화하면 끝나는 **전형적 CRUD**.
- 화면이 열 개 미만이고 실시간 요구가 없다.
- BE가 리소스 단위 REST이고 바꿀 수 없다.

이 경우에는 **중간 단계**가 맞다 — 이벤트 버스 없이, entity가 `applyCardMoved(queryClient, ...)`
같은 캐시 갱신 함수를 노출하고 feature가 그것을 직접 부른다. "읽기 모델의 구조는 읽기
쪽만 안다"는 핵심은 얻고 간접 참조 비용은 치르지 않는다. 한 커맨드가 여러 entity의
함수를 부르기 시작하면 그때 버스로 올린다.

---

## 11. 백엔드와의 대응

FE의 이 구조는 BE CQRS의 거울이다. BE가 같은 모양이면 계약이 1:1로 맞는다.

| BE (예: NestJS `@nestjs/cqrs`) | FE |
|---|---|
| `MoveCardCommand` + `CommandHandler` | `features/move-card` |
| `CardMovedEvent` | `shared/contracts/events.ts`의 `card/moved` |
| `EventHandler` → 읽기 DB 프로젝션 갱신 | `entities/*/model/*.projector.ts` → 쿼리 캐시 갱신 |
| `GetBoardQuery` + `QueryHandler` | `entities/board/api/use-board.ts` |
| 읽기 DB(비정규화 뷰) | TanStack Query 캐시 |

FE의 쿼리 캐시를 **"클라이언트에 있는 읽기 DB"**로 보면 전체가 한 문장으로 정리된다:
커맨드는 서버로 가고, 이벤트는 서버와 클라이언트 양쪽의 읽기 모델을 각각 갱신한다.
