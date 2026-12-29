# shared/ui

도메인을 모르는 공용 부품이다. 여기에는 **모든 부품에 통하는 규칙만** 둔다. 이 문서에 부품별
절을 만들지 않는다. 한 부품에만 해당하는 사실(다시 설치할 때 되살릴 것, 라이브러리와 어긋나는 점,
어느 부품을 쓸지)은 이렇게 둔다.

- 폴더로 된 부품(`select/` 등) → 그 폴더의 `CLAUDE.md`. 파일 머리 주석에는 그 문서를 가리키는 한 줄만 둔다.
- 파일 하나짜리 부품 → 그 파일 맨 위 주석.

부품 폴더는 `<이름>.tsx`에 구현을, `index.ts`에 `export *`만 둔다(`index.tsx`에 구현을 쓰지 않는다).

## 정본

- 모양은 `DESIGN.md`, 부품별 수치는 `docs/design-components.yaml`, 색 값은
  `src/app/globals.css`가 정본이다. 부품 주석이나 데모에 규칙을 옮겨 적지 않고 가리키기만 한다.
- HEX를 쓰지 않고 `DESIGN.md`의 "토큰과 클래스" 표에 있는 클래스를 쓴다.

## 바꿀 때

- 부품에 데모가 있으면(`src/views/*-demo-*.tsx`, 화면은 `/demo/<이름>`) **같은 커밋에서**
  데모의 예시, props 표, 접근성 설명, 문구에 적힌 수치를 함께 맞춘다. 데모가 실제와 다르면 틀린 규칙을
  퍼뜨린다(Select 데모가 42px 칸을 46px로 적고 있었다).
- 데모 화면의 "다크 테마로 보기"로 다크도 본다. 다크의 `--accent`·`--muted`는 목록 면과 색이 같아
  라이트에서만 보면 놓친다.
- 손가락으로 누르는 기기에서는 누르는 칸을 44px 이상으로 키운다(`pointer-coarse:`).
- 끝내기 전에 `npm run check`를 통과시킨다.

## shadcn으로 설치한 부품

- `shadcn add <이름>`으로 다시 설치하면 고친 내용이 덮어써진다. 되살릴 목록은 그 부품의 `CLAUDE.md`나
  파일 맨 위 주석에 있다. 다시 설치한 뒤에는 git diff에서 지워진 주석부터 확인한다.
- 설치 경로(`components.json`)는 `src/shared/ui`다. 폴더로 옮긴 부품을 다시 설치하면 덮어쓰지 않고
  `shared/ui/<이름>.tsx`를 새로 만들고, `export * from "./<이름>"`은 폴더보다 그 파일을 먼저 찾는다.
- 바탕 라이브러리는 base-ui다(radix가 아니다).
- shadcn의 `data-*` 변형은 `src/app/globals.css`가 가져오는 `shadcn/tailwind.css`에 정의돼 있다.
  대부분은 속성이 있기만 하면 잡지만 **`data-selected:`만은 `data-selected="true"`일 때만**
  잡는다. base-ui는 `data-selected=""`를 붙이므로 base-ui 부품에서는 `data-[selected]:`로 쓴다.
