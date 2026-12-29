# shared/ui/select

목록에서 하나(또는 여러 개)를 고르는 부품이다. 모양의 정본은 `DESIGN.md`의 Select 절, 수치는
`docs/design-components.yaml`의 `select-*` · `listbox` · `option*`이다. 쓰는 법과 예시는
`/demo/select`(`src/views/select-demo-view.tsx`)에 있다.

| 파일 | 내용 |
|---|---|
| `select.tsx` | base-ui Select를 감싼 부품 묶음(`Select` · `SelectTrigger` · `SelectContent` · `SelectItem` …) |
| `form-select.tsx` | 라벨 + Select + 에러를 묶은 `FormSelect`. `FormInput`과 계약이 같다 |

## 어느 것을 쓰나

- 라벨과 에러가 붙는 보통 폼 칸 → `FormSelect`. options에 `description`까지 받는다.
- placeholder · 그룹 · 여러 개 고르기 · 값 표시 바꾸기 · 툴바형 → `select.tsx`의 부품을 직접 조립한다.
- 선택지를 걸러내는 검색 → 이 부품으로는 안 된다. 글자를 치면 그 글자로 시작하는 항목으로 건너뛸
  뿐이다. 데모의 Popover 구현("검색할 수 있는 셀렉트")을 본다.
- 선택지가 2~4개이고 고르는 즉시 화면이 바뀜 → Select가 아니라 세그먼트(DESIGN.md).
- 휴대폰이나 단순한 폼 → 모양만 맞춘 네이티브 `<select>`(DESIGN.md). 데모에 예시가 있다.

## 부품이 하는 일과 하지 않는 일

- `SelectTrigger`의 `variant`: `default`는 Input과 같은 42px 상자, `toolbar`는 목록 위 정렬처럼
  툴바에 놓는 테두리 없는 32px ghost다. 툴바형에는 보이는 라벨이 없으니 `aria-label`을 준다.
- 목록이 열리면 트리거의 펼침 화살표가 뒤집힌다.
- 고른 항목은 색을 칠하지 않고 600 + 오른쪽 로즈 체크다. 가리키는 항목만 회색 면이다.
- `SelectItem`의 `description`은 목록에서만 라벨 아래 13px dim으로 보이고 트리거에는 나오지 않는다.
  고른 항목이어도 설명은 400이다. 라벨이 문자열이면 글자로 건너뛰는 기준을 라벨로 한정한다
  (`label`). 아이콘과 라벨을 함께 children으로 넘기면 설명이 아이콘 아래에서 시작하고, 건너뛰는
  기준에 설명이 섞인다. 아직 맞추지 않았다.
- `Select`에 `items`를 넘겨야 닫힌 트리거에 값 대신 라벨이 보인다.

## `shadcn add select`로 다시 설치할 때

`components.json`의 설치 경로는 `src/shared/ui`라서 이 폴더를 덮어쓰지 않고 **`src/shared/ui/select.tsx`를
새로 만든다.** 그러면 `shared/ui/index.ts`의 `export * from "./select"`가 이 폴더보다 그 파일을 먼저
찾아, 고친 부품 대신 원본이 조용히 쓰인다. 다시 설치했으면 새로 생긴 파일과 이 폴더의 `select.tsx`를
비교해 필요한 것만 옮기고, 새 파일은 지운다. 되살려야 하는 것:

- 트리거의 `variant`와 뒤집히는 화살표.
- 고른 항목은 `data-[selected]:`로 잡는다. shadcn의 `data-selected:`는 `="true"`만 잡는데 base-ui는
  `data-selected=""`를 붙여서 600이 적용되지 않는다.
- 가리키는 항목의 글자색을 자식(`**:`)에까지 내리지 않는다. 체크가 로즈 대신 잉크색이 된다.
- `SelectItem`의 `description`과 `label`.
- 목록은 테두리 없이 Overlay 그림자. 다크에서 가리키는 항목은 `bg-raised`다(다크의 `--accent`는 목록 면과
  색이 같다).
