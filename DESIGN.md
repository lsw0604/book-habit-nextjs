# DESIGN.md — book-habit

> **시각 디자인 정본.** 제품 정의는 `AGENTS.md`, 레이어 규칙은 `docs/architecture.md`가 담당한다.
> 이 문서의 모든 값은 `src/app/globals.css`에 CSS 변수로 구현되어 있다.
> 각 표의 **CSS 변수 / 클래스** 열이 코드와의 계약이다. 컴포넌트는 HEX가 아니라 그 클래스를 쓴다.

### 구현 현황 (2026-09-13)

- **토큰**: 컬러·elevation·radius 전부 `globals.css`에 구현 완료.
- **다크 테마**: 변수는 `.dark`에 정의됐지만 클래스를 붙이는 토글이 아직 없다 → 현재는 라이트만 렌더링된다. 그래도 신규 코드는 다크 대비를 항상 함께 검증한다.
- **구현된 컴포넌트** (`src/shared/ui/`): Button, Input, Textarea, FormInput, FormSelect, PasswordInput, Checkbox, Switch, RadioGroup, Label, Field, Separator, Avatar, Skeleton, Tooltip, Calendar, ActivityCalendar, InputDatepicker, InputTimepicker, Card, Select, Popover, Dialog, AlertDialog, EmptyState, Badge, Progress, Thumbnail.
- **미구현**: Toast, 연간 Streak Heatmap, Feed Item 등 → ④의 **신규 컴포넌트 파생 규칙**을 따라 만든다.

---

## ① Visual Theme & Atmosphere

- **톤**: Notion·Linear·Todoist 같은 미니멀 생산성 도구. 장식을 배제하고 화이트/뉴트럴 그레이 서피스 위에 콘텐츠(책·기록·통계·서평)만 또렷하게 남긴다. 청록(primary/secondary)는 버튼·배지·hover 같은 **인터랙션 하이라이트 전용**이다 — 카드처럼 항상 떠 있는 정적 서피스의 기본 배경으로 쓰면 화면 전체가 하이라이트된 것처럼 보인다.
- **밀도**: 대시보드(오늘의 기록·스트릭)는 여유롭게 지표를 크게, 서평·피드처럼 나열되는 화면은 Linear 리스트 뷰처럼 컴팩트하게.
- **철학**: "조용한 동기부여" — 게이미피케이션 대신 진행 바·배지·스트릭으로 담백하게, 텍스트는 가독성 우선, 소셜 요소는 Notion 댓글 UI처럼 절제한다.

---

## ② Color Palette & Roles

**Base 원시값** — 컴포넌트에서 직접 쓰지 않는다. 아래 시맨틱 표의 출처일 뿐이다.

```
teal.50 #E3FDFD · teal.200 #A6E3E9 · teal.400 #71C9CE · teal.600 #1E7A80 · teal.900 #0E4A4F
rose.300 #FDA4AF · rose.600 #E11D48
darkScale.bg #121418 · darkScale.surface #1E232B
gray100 #F5F5F5 · gray300 #E0E0E0 · gray500 #757575 · gray800 #333333
```

> 출처: Color Hunt 팔레트(`#E3FDFD` `#CBF1F5` `#A6E3E9` `#71C9CE`). 원본 4색은 전부 흰 배경 대비 2:1 미만이라
> 글자·버튼에 쓸 수 없어, 같은 색상에서 `teal.600`(흰 배경 5.06:1)·`teal.900`(9.95:1)을 파생해 채웠다.
> `#CBF1F5`는 쓰는 자리가 없어 원시값에 두지 않는다.

**이 팔레트는 청록 5단계 + 뉴트럴이 전부고, 예외색은 rose 하나다.** Success(초록)·Warning(노랑)
같은 상태색 세트를 두지 않는다 — 이 제품에는 경고할 일이 없고("아직 안 읽음"은 경고가 아니다),
완료·성공은 ①의 "조용한 동기부여"에 따라 초록 배지가 아니라 청록 스케일(진행 바·잔디 음영·
`highlight` 배지)이 표현한다. 색을 하나만 남기는 대신 그 하나는 선명하게 써서, 빨강이 보이면
**오류 아니면 되돌릴 수 없는 액션**이라는 뜻이 되게 한다.

**시맨틱 토큰 ↔ 코드** — 이 표가 정본이다.

| 역할                  | CSS 변수               | Tailwind 클래스                         | Light     | Dark      |
| --------------------- | ---------------------- | --------------------------------------- | --------- | --------- |
| 배경(기본)            | `--background`         | `bg-background`                         | `#FFFFFF` | `#121418` |
| 배경(서피스/카드)     | `--card`               | `bg-card`                               | `#F5F5F5` | `#1E232B` |
| 배경(옅은 구획)       | `--muted`              | `bg-muted`                              | `#F5F5F5` | `#1E232B` |
| 배경(hover 강조)      | `--accent`             | `hover:bg-accent`                       | `#E3FDFD` | `#1E232B` |
| 텍스트(타이틀)        | `--title`              | `text-title`                            | `#0E4A4F` | `#E3FDFD` |
| 텍스트(본문)          | `--foreground`         | `text-foreground`                       | `#333333` | `#E0E0E0` |
| 텍스트(보조)          | `--muted-foreground`   | `text-muted-foreground`                 | `#757575` | `#757575` |
| 텍스트(반전, 버튼 위) | `--primary-foreground` | `text-primary-foreground`               | `#FFFFFF` | `#121418` |
| 액션(기본)            | `--primary`            | `bg-primary` · `text-primary`           | `#1E7A80` | `#A6E3E9` |
| 액션(hover)           | `--primary-hover`      | `hover:bg-primary-hover`                | `#0E4A4F` | `#71C9CE` |
| 액션(보조)            | `--secondary`          | `bg-secondary`                          | `#A6E3E9` | `#0E4A4F` |
| 액션(비활성)          | `--disabled`           | `disabled:bg-disabled`                  | `#E0E0E0` | `#1E232B` |
| 보더(기본)            | `--border` · `--input` | `border-border` · `border-input`        | `#E0E0E0` | `#757575` |
| 보더/링(포커스)       | `--ring`               | `focus-visible:border-ring` `ring-ring` | `#A6E3E9` | `#71C9CE` |
| 모달 딤(backdrop)     | `--backdrop`           | `bg-backdrop`                           | `rgba(0,0,0,.4)` | `rgba(0,0,0,.6)` |

**예외색 (Danger)** — 폼 검증 오류와 파괴적 액션 **전용**. 팔레트에서 청록이 아닌 유일한 색이다.

| 역할   | CSS 변수        | Tailwind 클래스                       | Light     | Dark      |
| ------ | --------------- | ------------------------------------- | --------- | --------- |
| Danger | `--destructive` | `text-destructive` · `bg-destructive` | `#E11D48` | `#FDA4AF` |

> 다크가 더 **밝은** 이유는 `--primary`(teal.600 → teal.200)와 같다 — 어두운 지면에서는 색을
> 한 단계 올려야 대비가 선다. 그래서 `bg-destructive` 위 텍스트는 라이트·다크 모두
> `text-primary-foreground`다(다크에서는 그 값이 `#121418`로 뒤집힌다).
>
> 값 선택 근거는 대비다. 흰 배경 대비 rose.300은 1.89:1, rose.500은 3.67:1로 `FieldError`(Small
> 14px, 4.5:1 필요)에 못 미친다. rose.600이 4.70:1로 텍스트·버튼·보더를 모두 통과하는 첫 단계다.
> 다크에서는 `#121418` 대비 rose.300이 9.75:1이라 여유가 크다.

**차트**: `--chart-1`~`--chart-5`가 청록 계열 + 중립으로 정의돼 있다(`chart-1`이 가장 강조). 통계 화면은 이 순서대로 쓴다.

> 1. 다크에서 `--primary`는 **옅은** 청록이라 그 위 텍스트는 반드시 `text-primary-foreground`(어두운 색)다.
> 2. active(눌림) 토큰은 없다. `primary-hover`를 그대로 쓰거나 `opacity 85%`를 얹는다.
> 3. `--muted` 다크값이 `teal.900`이 아닌 이유: muted는 스켈레톤·비활성처럼 **물러나는** 자리라 채도 높은 청록이 역할을 뒤집는다. `teal.900`은 `--secondary`로 이미 노출돼 있다.
> 4. `--card`가 라이트에서 `teal.50`이 아니라 `gray100`인 이유: primary/secondary는 버튼·배지처럼 사용자가 실제로 누르는 액션 표면과 hover/active 피드백(`--accent`) 전용이다. 카드처럼 화면에 늘 떠 있는 정적 서피스에 청록을 깔면 인터랙션 강조가 아니라 그냥 배경색이 되어 하이라이트로서의 의미가 사라진다. `--accent`는 hover라는 일시적 피드백이라 예외적으로 청록 톤(`teal.50`)을 유지한다.
> 5. `--disabled` 다크값은 `gray500`(`#757575`)이 아니라 `darkScale.surface`(`#1E232B`, `--card`/`--muted`와 동일)다. `disabled:text-muted-foreground`도 같은 `gray500`이라, 그대로 두면 다크 모드 비활성 버튼의 배경과 글자가 같은 색이 되어 아이콘·라벨이 안 보인다(실측 확인: `MyBookButton`의 disabled 상태). 라이트는 `--disabled`(`#E0E0E0`)가 `--muted-foreground`(`#757575`)보다 밝아 이 문제가 없었다 — 다크도 배경을 표면 톤으로 가라앉혀 같은 관계(배경 ≠ 글자색)를 맞춘다.

---

## ③ Typography Rules

`--font-sans` = `Geist Sans → Noto Sans KR → ui-sans-serif → system-ui`. Geist에 한글 글리프가 없고 폰트 폴백은 글리프 단위로 동작하므로 **영문·숫자는 Geist, 한글은 Noto**가 받는다 — 순서를 바꾸지 않는다. 숫자·통계는 `font-mono`(Geist Mono).

| 레벨  | 크기 (모바일 / `md`↑) | 굵기 | line-height | Tailwind 클래스                                                            | 용도              |
| ----- | --------------------- | ---- | ----------- | -------------------------------------------------------------------------- | ----------------- |
| H1    | 28px / 32px           | 700  | 1.25        | `text-[1.75rem] md:text-[2rem] leading-tight font-bold tracking-[-0.01em]` | 페이지 타이틀     |
| H2    | 20px / 24px           | 700  | 1.3         | `text-xl md:text-2xl leading-[1.3] font-bold tracking-[-0.01em]`           | 섹션 타이틀       |
| H3    | 20px                  | 600  | 1.35        | `text-xl leading-[1.35] font-semibold`                                     | 카드 제목         |
| Body  | 16px                  | 400  | 1.6         | `text-base leading-[1.6]`                                                  | 본문              |
| Small | 14px                  | 400  | 1.5         | `text-sm leading-normal`                                                   | 보조 설명, 캡션   |
| Micro | 12px                  | 500  | 1.4         | `text-xs leading-[1.4] font-medium`                                        | 배지, 타임스탬프  |
| Stat  | 24px / 28px           | 700  | 1.2         | `font-mono text-2xl md:text-[1.75rem] leading-[1.2] font-bold`             | 스트릭 일수, 통계 |

- letter-spacing은 기본 `0`, H1·H2만 `-0.01em`로 좁힌다.
- Body/Small/Micro는 반응형으로 줄이지 않는다. 서평 본문은 `md:text-sm`으로 축소 금지 — 가독성이 ①의 원칙이다.

---

## ④ Component Stylings

### Radius 스케일

`--radius: 0.5rem`(8px)에서 파생된다. `rounded-lg`가 버튼 8px, `rounded-xl`(11.2px)이 카드 12px에 대응한다.

- `rounded-lg` 8px — 버튼 · 인풋 · 텍스트영역
- `rounded-xl` ≈12px — 카드 · 노트/서평 카드 / `rounded-2xl` ≈16px — 모달
- `rounded-[4px]` — 체크박스 · 책 표지 썸네일 / `rounded-full` — 배지 · 아바타 · 토글

### 구현된 컴포넌트

**Button** — `variant` × `size` 조합. 기본 padding `10px 20px`, Body 16px, `rounded-lg`. 모바일 터치 타깃 44×44px은 이 padding에서 충족된다.

| variant       | 기본                                         | hover               |
| ------------- | -------------------------------------------- | ------------------- |
| `default`     | `bg-primary text-primary-foreground`         | `bg-primary-hover`  |
| `outline`     | 투명 배경 + `border-primary text-primary`    | `bg-accent`         |
| `secondary`   | `bg-secondary text-secondary-foreground`     | `bg-primary-hover`  |
| `ghost`       | `text-primary`, 배경 없음                    | `bg-accent`         |
| `destructive` | `bg-destructive` — **삭제·파괴적 액션 전용** | `bg-destructive/85` |
| `link`        | `text-primary`, 밑줄 오프셋 4px              | `underline`         |

- size: `default`(px-5 py-2.5) · `sm`(px-4 py-2 text-sm) · `lg`(px-6 py-3) · `icon`(44×44) · `icon-sm`(36×36)
- Focus: `ring-2 ring-ring` + `ring-offset-2`
- Disabled: `bg-disabled text-muted-foreground cursor-not-allowed` (opacity로 죽이지 않는다)
- Active: `translate-y-px`

**Input / Textarea** — padding `10px 12px`, Body 16px, `rounded-lg`, `border-input`.

- Focus: `border-ring` + `ring-3 ring-ring/20` — 버튼의 2px 아웃라인과 **다르다**(규정이 서로 달라 일부러 다르게 뒀다)
- Error: `aria-invalid`로 `border-destructive` + `ring-3 ring-destructive/20`, 하단에 `FieldError`(Small, `text-destructive`)
- Disabled: `bg-disabled text-muted-foreground` / Textarea는 `field-sizing-content` + `min-h-16`
- **복합 입력의 껍데기**(`InputDatepicker`·`InputTimepicker`처럼 wrapper 안에 `<input>`을 품는 것)는 규격을 새로 쓰지 않고 `input/input.tsx`의 `inputShellClassName`을 쓴다. 같은 규정을 wrapper 기준 선택자(`focus-within` · `has-[input:disabled]` · `has-[[aria-invalid=true]]`)로 옮긴 것이라 `Input`과 **항상 같이 바꾼다.** 에러는 wrapper가 아니라 안쪽 input의 `aria-invalid`로 켠다. 높이는 고정값 없이 같은 padding + 한 줄로 맞추고, 한 줄보다 큰 아이콘 버튼은 `-my-1.5`로 눕힌다. 라벨·에러 간격은 `FormInput`과 같은 8px(`gap-2`)

| 컴포넌트    | 규격                                                                                                                                                                            |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `InputBase` | 좌우 슬롯(`leftSlot`·`rightSlot`)과 숫자 전용 포매터(`format`)를 가진 기본 입력. 껍데기는 `inputShellClassName` + `gap-2`. 슬롯의 장식 아이콘은 16px + `text-muted-foreground`. 슬롯의 버튼은 `InputIconButton`(`ghost` · `icon-sm` 36px · 아이콘 16px · `text-muted-foreground` → hover `text-foreground`)만 쓰고 `label`이 필수다. 버튼은 `-my-1.5`로 줄 높이 안에 눕히고 놓인 쪽 가장자리로 8px 붙인다. "지우기"는 컴포넌트 기능이 아니라 호출부가 슬롯에 넣는 버튼이다 |
| `FormInput` | Label + Input + FieldError 조합. `id` 필수(라벨 연결 + `aria-describedby`). 아이콘 16px, 좌/우 배치. `onIconClick`을 주면 버튼으로 렌더링되고 `iconLabel`이 강제된다            |
| `FormSelect` | Label + Select + FieldError 조합. `FormInput`과 **같은 계약**(`id` 필수, `error`가 `aria-invalid`·`aria-describedby`·`FieldError`를 함께 켠다). 라벨-컨트롤 간격도 `space-y-2`로 같다. 트리거는 `w-full`. 단 `label`은 `FormInput`과 달리 **필수**다 — 라벨 없는 select는 무엇을 고르는 자리인지 알 수 없다 |
| `Checkbox`  | 16×16px, `rounded-[4px]`, `border-input`. 체크 시 `bg-primary` + 14px 체크 아이콘. 터치 여유는 `after:-inset-x-3 after:-inset-y-2`                                              |
| `Switch`    | 트랙 32×18.4px (`sm` 24×14px), `rounded-full`. off `bg-input` / on `bg-primary`. knob은 `bg-background` 원(16px, `sm` 12px)                                                     |
| `Avatar`    | `sm` 24 · `default` 32 · `lg` 40px, `rounded-full`. 이미지 없으면 `bg-muted` 위 이니셜(Small, `text-muted-foreground`). `AvatarGroup`은 `-space-x-2` + `ring-2 ring-background` |
| `Label`     | Small 14px `font-medium leading-none`                                                                                                                                           |
| `Separator` | `bg-border`, 1px                                                                                                                                                                |
| `Skeleton`  | `bg-muted animate-pulse` (주기 1.5s)                                                                                                                                            |
| `Tooltip`   | `z-50`(= z-tooltip), 반전 배경 `bg-foreground` + 화살표                                                                                                                         |

**Calendar** — react-day-picker 기반 날짜 선택 그리드(`InputDatepicker`의 팝오버 내용물). 날짜 색은 **3단계 위계**로만 쓴다.

| 대상                | 색                                     |
| ------------------- | -------------------------------------- |
| 이번 달 평일        | `text-foreground`                      |
| 이번 달 주말        | `text-muted-foreground`                |
| 다른 달(outside)    | `text-muted-foreground` + `opacity-50` |

- 오늘은 `bg-muted`, 선택은 `bg-primary` + `text-primary-foreground`. **청록은 선택된 하루에만** 쓴다 — 모든 날짜가 청록이면 "고른 날"이 사라진다.
- 날짜 버튼은 `ghost` Button으로 렌더링되는데 이 레포의 `ghost`는 `text-primary`다. 그래서 버튼에 **`text-inherit`을 반드시 걸어** 셀(`<td>`)의 색을 물려받게 한다. 안 그러면 위 3단계가 통째로 가려진다(실측 확인).
- 주말 판정은 `dayOfWeek` modifier로 한다. `nth-child`로 열을 세면 `weekStartsOn`이 바뀔 때 조용히 어긋난다.
- **일요일 빨강을 쓰지 않는다.** 한국 달력 관행이지만 ②가 `--destructive`를 오류·파괴적 액션 전용으로 못 박았고, 장식으로 넓히면 "빨강 = 위험"이라는 신호가 희석된다. 채택하려면 카카오 버튼처럼 ②에 별도 예외 조항을 먼저 세워야 한다.

**ActivityCalendar** — 월 단위 활동 캘린더. 카드 껍데기는 `bg-card` + `rounded-xl` + `shadow-elevation-1` + `p-4 md:p-6`, 헤더 제목은 H2, 월 이동은 `size="icon"` 버튼 + 20px Chevron, 그리드는 `grid-cols-7 gap-1`에 요일 헤더 Micro + `text-muted-foreground`.

- **지면**: 라이트에서 `bg-background`(흰색), 다크에서 `bg-card`. `--card`는 이제 라이트·다크 모두 뉴트럴 톤이라 잔디 램프(`bg-primary/25`~)와 색상 계열이 겹치지 않는다 — 이 비대칭은 색상 충돌 회피가 아니라 ⑥의 계층 규칙 때문이다: 다크는 그림자만으로 계층이 안 드러나서 `bg-card`로 서피스를 한 단계 밝혀야 하고, 라이트는 흰 배경 위 `shadow-elevation-1`만으로 카드 경계가 충분히 드러나 굳이 톤을 얹지 않는다. 카드 경계는 `border-border` + `shadow-elevation-1`이 맡는다. **차트·히트맵처럼 색으로 값을 인코딩하는 서피스는 인코딩 팔레트와 겹치지 않는 지면 색을 쓴다**는 원칙은 여전히 유효하다 — 인코딩색이 바뀌면 그때 이 지면 규칙도 같이 재검토한다. 이 캘린더를 `Popover`(오버레이 본체 규칙에 따라 기본 배경이 이미 `bg-background dark:bg-card`다) 안에 넣을 때도 이 비대칭이 그대로 이어진다 — `Calendar`는 `in-data-[slot=popover-content]:bg-transparent`로 부모 배경을 그대로 물려받으므로, 로컬 오버라이드 없이도 `input-datepicker` 같은 곳에서 지면 규칙이 자동으로 맞는다.
- 날짜 숫자는 셀 좌측 상단(`top-1 left-1`, Micro 스케일)에 고정한다. 셀 콘텐츠가 달라도 날짜 위치가 같아야 한 달을 훑을 수 있다.
- 날짜 셀의 겉 `<button>`은 포커스 링만 갖는다. **배경·비율·날짜 숫자는 `DayComponent`가 소유한다** — 잔디처럼 셀을 가득 칠하거나 책 표지로 채우려면 겉껍데기가 시각적 결정을 하면 안 된다.
- **잔디(활동량 음영)**: `bg-muted` → `bg-primary/25` → `/50` → `/75` → `bg-primary` 5단계. `/75`부터 텍스트는 `text-primary-foreground`. 활동량이 많은 걸 초록으로 칠하지 않는 이유는 ②다 — 팔레트에 초록이 없고, 성취는 청록 스케일이 표현한다. 색만으로 정보를 주지 않도록 기록 개수를 `aria-label`에 싣는다.
- **점(`ActivityDotDay`)**: 같은 개수를 `bg-primary` 점 개수로 인코딩한다(`size-1.5`, `gap-1`, 최대 3개). 셀을 칠하지 않아 지면 충돌이 없고 날짜 숫자에 반전이 필요 없다. 선택 표시는 채우기가 아니라 `ring-2 ring-ring` — `bg-primary`로 채우면 같은 색인 점이 사라진다. **"어느 주가 빽빽했나"를 스캔하려면 잔디, "이 날 몇 건인가"를 세려면 점**을 쓴다.
- **주말**: `text-muted-foreground`로 물러난다. 일요일 빨강 같은 한국 달력 관행은 상태색을 장식에 쓰는 것이라, 채택하려면 카카오 버튼처럼 별도 예외 조항이 필요하다.

**Badge** — `rounded-full` + Micro(`text-xs leading-[1.4] font-medium`) + `px-2 py-1`. 아이콘을 넣으면 12px(`size-3`)로 눕는다.

| variant                               | 스타일                                   | 용도                                  |
| ------------------------------------- | ---------------------------------------- | ------------------------------------- |
| `secondary` (기본)                    | `bg-secondary text-secondary-foreground` | **클릭 가능한** 배지 (액션 표면)      |
| `outline`                             | `border-border text-muted-foreground`    | 강조하지 않는 중립 값(기본값 표시 등) |
| `highlight`                           | `border-secondary text-title`            | 표시 전용 배지의 강조                 |
| `destructive`                         | `bg-destructive text-primary-foreground` | 되돌릴 수 없는 상태 표시 전용(②)      |

**배경을 채우는 배지 vs 글자만 물들이는 배지** — ⑦은 배지 색을 `bg-secondary`나 상태색으로 제한하면서, 같은 절에서 청록 배경을 "**조작하는** 표면과 일시적 피드백"에만 허용한다. 두 조항이 만나는 지점이 여기다.

- **클릭할 수 있는 배지**(필터 토글, 태그 선택 등)는 액션 표면이므로 `secondary`로 배경을 채운다.
- **읽기 전용으로 항상 떠 있는 배지**(필터 요약, 메타 정보)는 배경을 채우면 "정적 서피스에 청록 배경" 금지에 걸린다. `outline`·`highlight`로 **테두리와 글자만** 쓴다.
- **여러 개를 나열할 때는 기본값을 `outline`, 사용자가 바꾼 값만 `highlight`로 둔다.** 그래야 청록이 "여기가 달라졌다"는 신호로 남는다. 전부 칠하면 강조가 사라진다.
- `highlight`의 글자가 `text-primary`가 아닌 이유는 **대비 여유**다. 라이트에서 `--primary`(#1E7A80)는 흰 배경 대비 5.06:1로 Micro 12px의 WCAG AA(4.5:1)를 겨우 넘고, `bg-card` 위에서는 4.64:1까지 내려간다. `--title`(#0E4A4F)은 9.95:1이고, `--secondary-foreground` 주석이 지목하는 "배지 텍스트" 값이 정확히 이것이다.
- 배지만으로 뜻이 통하지 않으면(예: "10개"가 무엇의 10개인지) 항목 이름을 `sr-only`로 함께 싣는다. 시각적으로는 값만 두되 스크린리더에는 온전한 문장이 읽혀야 한다.

**Progress** — 진행률 바. 트랙 `bg-muted` + 채움 `bg-primary` + `rounded-full`, 높이 `h-1`(4px). 폭 전환은 ⑤ Motion의 기본 트랜지션(150ms)을 쓴다.

- `role="progressbar"` + `aria-valuenow/min/max`를 항상 싣고, **`label`로 무엇의 진행인지 밝힌다.** 바만으로는 스크린리더가 "62%"까지만 읽는다.
- **값이 "없음"이면 0으로 그리지 말고 호출부에서 바를 통째로 뺀다.** 빈 바는 "0% 진행"으로 읽혀 거짓말이 된다("총 페이지를 모르는 책"과 "아직 안 읽은 책"은 다르다).
- 옆에 수치를 함께 둘 때는 ⑦에 따라 `font-mono`를 쓴다.

**Tag Cloud** (`entities/public-tag`의 `PublicTagCloud`) — 많이 붙은 태그를 크기로 인코딩해 좌표 평면에 흩어 놓는 워드 클라우드. 칩·배지로 감싸지 않고 글자만 쓴다.

| 단계 | 기준(순위) | 스타일 |
| ---- | ---------- | ------ |
| 3 | 상위 20% | H3 `text-xl leading-[1.35] font-bold text-primary` |
| 2 | 50%까지 | Body `text-base leading-[1.6] font-medium text-title` |
| 1 | 나머지·최솟값과 동점 | Small `text-sm leading-normal text-muted-foreground dark:text-foreground/60` |

- **색도 단계를 말한다**: 선명한 청록 → 짙은 청록 → 뉴트럴 회색. 한 색으로만 칠하면 구름이 단조롭다. 쓰는 색은 여전히 ②의 청록 스케일과 뉴트럴뿐이다.
- **지면은 라이트 `bg-background` · 다크 `bg-card`**(위 ActivityCalendar 지면 규칙 — 색으로 값을 인코딩하는 서피스). 라이트 `bg-card`(#F5F5F5)에서는 1단계 회색이 4.23:1로 미달이다(3단계 청록은 4.64:1로 통과하지만 여유가 없다).
- 대비 근거(위 지면 기준): 3단계 `text-primary`는 라이트 5.06:1 · 다크 11.11:1로 크기와 무관하게 통과한다. 2단계 `text-title` 라이트 9.95:1 · 다크 14.83:1. 1단계 라이트 muted 4.61:1, 다크는 muted(#757575)가 카드 위 3.43:1이라 `text-foreground/60`(5.19:1).
- **크기는 ③의 세 단계만** 쓴다. 개수에 비례하는 연속 크기는 타이포 스케일 밖의 값을 발명하게 된다. 단계는 개수 비율이 아니라 **순위**로 나눈다 — 하나가 압도적이면 비율 기준으로는 나머지가 전부 1단계로 뭉개진다. 전부 동점이면 강조할 것이 없으므로 전부 1단계다.
- **배치**: 고정 폭 320px 좌표계(가장 좁은 폰에도 들어가는 값)를 가운데 정렬하고, 태그는 `absolute`로 놓는다. 너비는 글자 수로 추정한다(한글 1em · 그 외 0.65em) — DOM을 재지 않아 첫 프레임부터 자리가 확정된다. 큰 단계부터 타원 나선을 따라 겹치지 않는 자리에 놓는다. **첫 빈 자리에 바로 놓지 않는다** — 첫 빈 자리는 늘 이웃 가장자리에 딱 붙은 자리라, 모두 그렇게 놓이면 간격이 고르고 가로 띠가 생겨 격자처럼 보인다. 첫 빈 자리보다 조금 더 바깥(큰 태그 +8px · 중간 +28px · 작은 태그 +44px)까지 빈 자리를 후보로 모아 그중 하나를 고른다. 이 선택과 함께 `tagId` 시드로 출발 각도, 출발 반지름(큰 태그 0~24px · 중간 28~80px · 작은 태그 56~112px), 둘레 여백(4~20px, 4px 단위)을 흔든다. 세로 반지름 비율은 0.6 — 더 누르면 가로 띠가 생기고, 작은 태그를 너무 바깥에서 출발시키면 좌우는 보드 폭에 막혀 위아래로만 흩어져 보드가 세로로 길어진다. 렌더마다 같은 결과여야 하므로 `Math.random`은 쓰지 않는다(하이드레이션이 깨진다). 보드 밖 자리는 벽에 밀어 넣지 않고 건너뛴다(밀어 넣으면 벽을 따라 일렬로 붙는다). 자리가 없으면 태그를 버리지 않고 보드가 세로로 길어진다.
- 글자 크기·줄 높이를 바꾸면 배치 계산의 `TAG_CLOUD_METRICS`도 **같이** 바꾼다. 한쪽만 바꾸면 겹친다.
- **접근성**: DOM 순서는 많이 붙은 순이라 화면 위치와 무관하게 인기순으로 읽힌다. 크기로만 주는 정보를 개수 `sr-only`("책 1,840권")로 함께 싣는다.

**인용구·독서 노트** (`entities/quote`의 `QuoteList`, `entities/book-note`의 `BookNoteContent`) — 사용자가 직접 쓴 글이라 메타 정보가 아니라 본문으로 다룬다. 글은 Body + `whitespace-pre-wrap wrap-break-word`로 줄이거나 자르지 않는다. 인용구의 쪽수는 Micro + `font-mono`, 노트의 칸 이름은 Small + `font-medium text-title`이다. 인용구 목록은 `divide-y`로 나누고 카드로 감싸지 않는다.

**EmptyState** — 리스트·상세 패널이 보여줄 게 없을 때 그 자리를 채우는 상태 화면. 검색 전 안내, 결과 0건, 조회 실패, 항목 미선택이 **전부 같은 뼈대**를 쓴다 — 화면마다 정렬·아이콘 유무가 달라지면 사용자가 같은 상황을 다른 화면으로 오인한다.

전체가 **①의 Notion 톤을 가장 엄격하게 적용하는 자리**다. 빈 화면은 제품이 사용자에게 사과하거나 설득하는 자리가 아니라 그냥 조용히 비어 있는 자리다 — 그래서 일러스트·배지·큰 제목·테두리 박스를 전부 쓰지 않고, 위계를 **색과 여백으로만** 만든다.

- **지면**: 배경·테두리·그림자 **없음**. ④ 파생 규칙 1의 `bg-card`를 쓰지 않는 유일한 예외다 — 리스트가 있어야 할 자리에 서피스가 떠오르면 "비어 있다"가 아니라 "항목이 하나 있다"로 읽힌다. 같은 이유로 Trello식 `border-dashed` 플레이스홀더도 쓰지 않는다.
- **뼈대**: `h-full w-full` + 세로·가로 중앙 정렬, `px-4 py-10`, `text-center`. 간격은 바깥 `gap-4`(텍스트 묶음 ↔ 액션) · 안쪽 `gap-2`(아이콘 ↔ 텍스트) · `gap-1`(제목 ↔ 설명)로 ⑤ 표의 값만 쓴다.
- **아이콘**: **배지 없이 20px Lucide 아이콘 하나.** 원형 `bg-muted` 배지를 두면 빈 상태가 화면의 주인공이 된다. ⑦의 크기 3종 중 20px을 재사용한다.
- **텍스트**: 제목은 `<h3>` 태그를 쓰되 시각 스케일은 **Body 16px + `font-medium` + `text-foreground`**로 낮춘다. 의미론적 위계(heading)와 시각적 위계를 일부러 분리하는 자리다 — `text-title`(청록)이나 H3 20px를 쓰면 "없음"이 섹션 제목만 한 무게를 갖는다. 설명은 Small + `text-muted-foreground`. 묶음에 `max-w-xs` + `wrap-break-word`(제목에 사용자가 입력한 검색어가 실린다).
- **`variant="error"`**: **아이콘만** `text-destructive`로 물들인다(⑦ — 상태색은 배경 장식이 아니다). 아이콘이 구조적으로 항상 함께 있어 "상태색은 아이콘·라벨과 함께" 규정이 자동으로 지켜진다.
- **액션**: children 슬롯에 Button `variant="ghost" size="sm"` + 16px 아이콘. 빈 화면의 액션은 권유지 요구가 아니라서 `outline`의 테두리조차 얹지 않는다. 재시도는 파괴적 액션이 아니므로 `destructive`를 쓰지 않는다.

**AlertDialog** — 되돌릴 수 없는 액션의 확인 창. `@base-ui/react`의 **AlertDialog**를 쓴다(Dialog가 아니다) — **바깥(딤) 클릭으로 닫히지 않고**(`disablePointerDismissal`이 강제라 prop으로 되돌릴 수 없다) `role="alertdialog"`로 읽힌다. **ESC는 닫힌다** — 키보드 탈출구는 남겨야 하고, 딤 클릭과 달리 의도 없이 눌리지 않는다. 초기 포커스는 팝업 안 첫 tabbable로 가므로 **DOM 순서를 취소 → 실행으로 두면** 덜 파괴적인 쪽이 잡힌다. 포커스 트랩·스크롤 잠금·포털·`aria-modal`은 전부 프리미티브가 맡으므로 직접 구현하지 않는다.

> 딤 클릭으로 닫는 게 맞는 창은 **Dialog**다. 되돌릴 수 없는 확인이 아니라 보기·입력 목적의 창(기록 상세, 등록/수정 폼)은 Dialog를 쓰고 딤 클릭 닫기를 기본으로 둔다. 단 입력 중인 폼은 `disablePointerDismissal`로 막는다 — 거기서는 딤 클릭이 '취소'가 아니라 '작성 중인 내용 폐기'가 되기 때문이다.
>
> 두 창의 껍데기(딤·본체·제목·푸터)는 `shared/ui/modal-shell.ts`를 함께 쓴다. `Dialog` 안에서 뜨는
> `Popover`(날짜 달력 등)는 창에 가리지 않도록 `z-40`으로 올라온다.
>
> **저장·삭제 요청이 진행되는 동안에는 두 창 모두 ESC로도 닫히지 않는다.** 그때 닫히면 실패해도 안내를
> 볼 곳이 없다. 요청에는 제한 시간이 있어 창에 갇히지 않는다. 폼은 `useDialogCloseLock`으로 잠근다.

- **딤**: `bg-backdrop` + `z-40`. 투명도만 쓰고 **블러를 얹지 않는다**(⑦ 장식 금지). 다크가 더 짙은 이유는 ⑥ elevation과 같다 — 어두운 지면 위에서는 40%로 뒤가 물러나지 않는다.
- **본체**: `bg-background dark:bg-card`(④ 파생규칙 1 오버레이) + `border-border` + `shadow-elevation-4` + `z-40`. 그림자는 ⑥에 따라 이 하나뿐이라 `ring`을 덧대지 않는다.
- **반응형 형태**(⑧): `< sm`은 하단에 붙는 **바텀 시트**(`rounded-t-2xl`, 아래에서 올라옴, `pb`에 `env(safe-area-inset-bottom)`), `sm`↑는 **중앙 다이얼로그**(`rounded-2xl`, `sm:max-w-md`, scale 0.96→1). 화면 폭은 `sm:` 브레이크포인트로 가르고 JS로 읽지 않는다 — JS는 값이 확정되기 전 첫 프레임이 그려져 등장 방향이 튄다.
- **모션**: ⑤ 진입/퇴장 200ms ease-out + `motion-reduce:transition-none`. transition으로 구현할 때 시작·끝 상태는 반드시 `data-[starting-style]` / `data-[ending-style]`로 잡는다 — `data-open`·`data-closed`는 **상태** 속성이라 키프레임(`animate-in`)용이고, 열릴 때 `data-closed`는 한 번도 붙지 않아 전환 없이 최종 위치에 바로 그려진다.
- **내부**: `p-4 md:p-6`, 블록 간 `gap-4`. 제목은 H3 + `text-title`, 설명은 Small + `text-muted-foreground`(제목↔설명 `gap-1`).
- **푸터**: 배경·테두리 없는 버튼 줄(`gap-2`, `sm:justify-end`). 지면을 깔면 ①의 미니멀 톤에서 무거워진다. DOM 순서는 **취소 → 실행**이고 `flex-col-reverse`로 좁은 화면에서 실행이 위로 간다 — 덜 파괴적인 쪽을 키보드가 먼저 만나고, 엄지에서 먼 자리에 파괴적 버튼을 둔다.
- **버튼**: 실행은 `destructive`(⑦ — 파괴적 액션 전용), 취소는 `outline`. 실행 버튼은 **닫기를 겸하지 않는다** — 뮤테이션이 실패하면 창이 열린 채 남아야 에러를 보고 다시 시도할 수 있다.
- **아이콘 배지를 두지 않는다.** EmptyState와 같은 이유다(④ EmptyState) — 원형 `bg-muted` 배지는 ④에 없는 규격이고 확인 창을 과장한다.
- **마찰은 잃을 게 있을 때만 준다.** 지울 대상에 딸린 기록이 없으면 확인 없이 실행한다. 띄울 때는 **무엇이 함께 사라지는지 개수를 문장에 싣는다**("독서 기록 12개, 서평 1개가 함께 삭제됩니다") — "정말 삭제할까요?"만으로는 판단할 근거가 없고, 매번 뜨는 확인 창은 곧 읽지 않고 누르는 버튼이 된다.

**예외 — 카카오 로그인 버튼**: ⑦의 "버튼은 청록 계열만" 규칙에서 유일하게 면제된다. 카카오 개발자 가이드가 배경 `#FEE500` · 텍스트 `rgba(0,0,0,.85)`를 요구하는 **서드파티 브랜드 규정**이기 때문이다. 이 예외를 다른 소셜 버튼으로 확장할 때도 같은 근거(공식 브랜드 가이드)가 있어야 한다.

### 신규 컴포넌트 파생 규칙

아직 없는 컴포넌트(Card, Badge, Toast, Modal, Progress, Heatmap, Feed Item 등)를 만들 때는 새 값을 발명하지 말고 아래에서 조합한다.

1. **배경** — 얹히는 서피스 `bg-card`, 물러나는 구획 `bg-muted`, 오버레이 본체 `bg-background dark:bg-card`(Popover·Select 드롭다운처럼 라이트는 흰 배경+그림자로 충분하고 다크는 ⑥에 따라 서피스를 한 단계 밝혀야 한다). 단, 값을 색으로 인코딩하는 서피스(캘린더·히트맵·차트)는 이 기본값 대신 위 ActivityCalendar의 지면 규칙을 우선한다.
2. **테두리·반경** — `border border-border` + 위 Radius 스케일
3. **그림자** — `shadow-elevation-{1..4}` 중 **하나만**: 카드 1 / 드롭다운·hover 2 / 팝오버·툴팁 3 / 모달 4
4. **텍스트** — 제목 `text-title`, 본문 `text-foreground`, 메타 `text-muted-foreground`
5. **강조** — 오류·파괴적 액션만 `destructive`, 나머지는 전부 `primary` 계열(②)
6. **패딩·z-index** — ⑤ 표의 값만. 카드 내부는 `p-4 md:p-6`
7. 라이트/다크 두 테마 대비를 확인한 뒤 커밋한다

> **Card vs 리스트 로우**: 검색 결과·피드처럼 여러 항목이 나열되는 화면(Feed Item 등)은
> 항목마다 Card(테두리+그림자+radius)로 감싸지 않는다 — ①의 "Linear 리스트 뷰처럼
> 컴팩트하게"와 어긋나게 무거워진다. 대신 컨테이너에 `divide-y divide-border`를 주고
> 각 항목은 배경·테두리 없는 플랫 로우(`flex items-center gap-4 py-3`)로 만든다. Card는
> 화면에 독립적으로 떠 있는 요소(대시보드 위젯, 상세 정보 블록)에만 쓴다.

---

## ⑤ Layout Principles

**Base unit 4px.** 모든 spacing은 4의 배수.

| 토큰        | 값   | Tailwind      | 용도                                     |
| ----------- | ---- | ------------- | ---------------------------------------- |
| `space-xs`  | 4px  | `gap-1` `p-1` | 아이콘–텍스트 간격                       |
| `space-sm`  | 8px  | `gap-2` `p-2` | 인풋 내부 여백, 배지 padding             |
| `space-md`  | 16px | `gap-4` `p-4` | 카드 내부 padding(모바일), 컴포넌트 간격 |
| `space-lg`  | 24px | `gap-6` `p-6` | 섹션 padding(데스크톱), 카드 간 간격     |
| `space-xl`  | 40px | `gap-10`      | 섹션과 섹션 사이                         |
| `space-2xl` | 64px | `gap-16`      | 페이지 상단 여백, 큰 구획 분리           |

- **컨테이너**: 최대 `1200px` 센터 정렬, 좌우 padding `16~24px`. 인증 화면처럼 좁은 폼은 `max-w-sm`.
- **그리드**: 12-column, gutter `24px`(데스크톱) / `16px`(모바일).
- **앱 셸**: `(main)`은 `h-dvh` 안에서 헤더·main·바텀네비가 높이를 나눠 갖도록 설계됐다(현재 `main`만 구현). main이 확정된 높이를 가지므로 내부 스크롤 화면은 `h-full`/`flex-1`만으로 동작한다 — 별도 높이 계산을 넣지 않는다.
- **Safe area**: 바텀 탭바·상단 고정 토스트는 `env(safe-area-inset-*)`를 padding에 반영한다.

z-index는 아래 6단계만 쓴다. 코드에서는 Tailwind `z-0`~`z-50`이 그대로 대응한다.

| Z-index      | 값  | 용도                 |
| ------------ | --- | -------------------- |
| `z-base`     | 0   | 기본 콘텐츠          |
| `z-sticky`   | 10  | 바텀 탭바, 고정 헤더 |
| `z-dropdown` | 20  | 드롭다운, 팝오버     |
| `z-toast`    | 30  | 토스트/스낵바        |
| `z-modal`    | 40  | 모달 오버레이·본체   |
| `z-tooltip`  | 50  | 툴팁 (항상 최상단)   |

### Motion

- **기본 트랜지션** `150ms ease` — hover, focus, active
- **진입/퇴장** `200ms ease-out` — 모달, 토스트, 드롭다운 (opacity + scale 0.96→1)
- **skeleton 펄스** `1.5s ease-in-out infinite`
- `prefers-reduced-motion: reduce`에서는 트랜지션 없이 즉시 전환

---

## ⑥ Depth & Elevation

그림자는 **항상 하나만** 적용한다. 중첩 금지.

| 레벨 | 클래스               | 용도                   | Light                          | Dark                          |
| ---- | -------------------- | ---------------------- | ------------------------------ | ----------------------------- |
| 0    | (없음)               | 페이지 배경, flat 요소 | none                           | none                          |
| 1    | `shadow-elevation-1` | 카드, 리스트 아이템    | `0 1px 2px rgba(0,0,0,0.06)`   | `0 1px 2px rgba(0,0,0,0.4)`   |
| 2    | `shadow-elevation-2` | 호버된 카드, 드롭다운  | `0 4px 8px rgba(0,0,0,0.10)`   | `0 4px 8px rgba(0,0,0,0.5)`   |
| 3    | `shadow-elevation-3` | 팝오버, 툴팁           | `0 8px 16px rgba(0,0,0,0.14)`  | `0 8px 16px rgba(0,0,0,0.55)` |
| 4    | `shadow-elevation-4` | 모달, 다이얼로그       | `0 16px 32px rgba(0,0,0,0.18)` | `0 16px 32px rgba(0,0,0,0.6)` |

다크모드에서는 그림자만으로 계층이 드러나지 않는다. `bg-background`(`#121418`) 위에 `bg-card`(`#1E232B`)를 얹어 **서피스 자체를 한 단계 밝혀** 계층을 만들고, 그림자는 보조로만 쓴다.

---

## ⑦ Do's and Don'ts

**Do**

- 색상은 항상 시맨틱 클래스(`bg-primary`, `text-title`)로 참조한다. HEX는 `globals.css`에만 존재한다.
- `destructive`는 아이콘이나 텍스트 라벨과 **함께** 쓴다 (색맹 접근성). 색 하나로만 "위험"을 말하지 않는다.
- 스트릭·목표 같은 핵심 지표는 `font-mono` + Stat 스케일로 통일한다.
- 새 CSS 변수를 `:root`에 추가하면 `.dark`에도 **같은 커밋에서** 추가한다.
- 아이콘은 Lucide만, stroke-width 2px, 16px(인라인) / 20px(버튼·인풋·EmptyState) / 24px(내비게이션). 색은 `text-muted-foreground` · `text-primary` · 상태색 중에서만.
- 빈 화면은 조용히 비워 둔다. 일러스트·아이콘 배지·`border-dashed` 박스로 존재감을 만들지 않는다 — ①의 "조용한 동기부여"가 빈 상태에도 적용된다.
- 로딩·빈 상태·에러를 화면마다 새로 만들지 않는다. 로딩은 `Skeleton`, 나머지 셋(빈·에러·미선택)은 `EmptyState`로 통일한다.
- 스켈레톤은 대체할 실물과 **같은 태그·같은 여백**을 쓴다. 로딩이 결과로 바뀔 때 줄 높이가 튀면 스켈레톤이 오히려 체감 지연을 만든다.
- **스켈레톤은 처음 불러올 때만 쓴다.** 이미 결과가 떠 있는데 조건이 바뀌어 다시 불러오는 중이라면(필터 변경 등) 목록을 스켈레톤으로 갈아끼우지 말고, 이전 결과를 `opacity-60` + `transition-opacity duration-150`으로 흐리게 두고 `aria-busy`를 켠다. 보고 있던 항목이 사라지면 사용자가 위치 감각을 잃는다. 이 `opacity-60`은 아래 Don't의 disabled 표현과 **다른 것**이다 — 비활성이 아니라 "갱신 중"을 뜻한다.
- 조회 실패에는 재시도 경로를 함께 준다(`refetch`를 부르는 `ghost` 버튼). 에러 문구만 남기면 사용자가 새로고침 말고 할 수 있는 게 없다.

**Don't**

- 그라데이션 배경 금지. 팔레트는 단색 톤으로만 구성한다.
- 그림자 2개 이상 겹치기 금지 (⑥ 표에서 하나만).
- `bg-primary` 위에 `text-primary-foreground`가 아닌 텍스트 색 금지 (다크에서 대비가 무너진다).
- `destructive`를 오류·파괴적 액션 밖으로 넓히지 않는다. "저장" 버튼은 `bg-primary`이고, 완독·목표 달성처럼 **좋은** 소식에는 애초에 쓸 색이 없다 — 청록 스케일로 표현한다(②).
- **Success/Warning 토큰을 다시 만들지 않는다.** 한 번 있었는데 어디서도 쓰이지 않아 지웠다(실측: 배지 variant 정의 2줄 외 사용처 0). 초록·노랑이 꼭 필요한 화면이 생기면 그때 이 조항부터 고친다.
- `bg-primary`·`bg-secondary`를 카드·패널처럼 항상 떠 있는 정적 서피스의 기본 배경에 쓰지 않는다. 버튼·배지처럼 사용자가 조작하는 액션 표면과 `hover:bg-accent` 같은 일시적 피드백에만 쓴다 — 정적 서피스는 `bg-card`/`bg-muted`(뉴트럴 톤)가 맡는다.
- 배지에 새 색 추가 금지 — `bg-secondary` 또는 상태색 셋 중에서만 고른다.
  단 **배경을 채우는 건 클릭 가능한 배지만**이다. 읽기 전용 표시 배지는 배경 없이
  글자·테두리로 강조한다(④ Badge의 `highlight`) — 정적 표시에 청록 배경을 까는 건
  바로 아래 서피스 조항과 충돌한다.
- disabled를 `opacity-50`으로 처리하지 않는다 — `bg-disabled text-muted-foreground`가 규정이다.
  **예외 — `Checkbox`·`Switch`·`RadioGroup`**: 이 셋은 `disabled:opacity-50`을 쓴다. 채워짐 자체가 곧
  선택 상태(`bg-primary`)라, `bg-disabled`로 칠하면 "선택된 것처럼" 보여 상태와 충돌한다(⑥ 카드 지면
  규칙과 같은 이유). 16px 안팎의 작은 토글류에 한해서만 이 예외를 쓰고, 새 컨트롤을 만들 때 임의로
  넓히지 않는다.
- `shadcn add <component>`로 재설치하면 Button/Input/Textarea의 커스터마이징이 **덮어써진다.** 재설치 후에는 각 파일 상단 주석의 항목을 다시 적용한다.

---

## ⑧ Responsive Behavior

Tailwind 기본 브레이크포인트를 그대로 쓴다 — `sm` 640(큰 모바일) · `md` 768(태블릿) · `lg` 1024(데스크톱) · `xl` 1280px(와이드).

- **터치 타깃 최소 44×44px** — 아이콘 버튼은 `size="icon"`(`size-11`)을 쓴다.
  **예외 — `Calendar`(react-day-picker) 날짜 그리드 셀**: `--cell-size`가 28px다. `Popover`
  폭(`w-72`=288px) 안에 7열을 44px로 채우면 308px가 필요해 안 들어간다. 날짜 그리드는
  업계에서도 흔히 44px 예외를 두는 영역이라 그대로 둔다 — `ActivityCalendar`의 날짜 셀은
  이 예외에 해당하지 않는다(그리드 폭이 고정 폭 제약을 받지 않는다).
- **축소 전략**
  - `< md`: 사이드바 대신 바텀 탭 내비게이션, 카드 1열 스택
  - `md ~ lg`: 카드 2열 그리드, 사이드바는 아이콘만(collapsed)
  - `>= lg`: 사이드바 전체 노출(라벨 포함), 카드 3열, 컨테이너 1200px 센터 정렬
- **타이포그래피**: H1·H2·Stat만 `md` 미만에서 한 단계 축소(③ 표의 클래스에 이미 반영). Body/Small/Micro는 고정.

---

## ⑨ Agent Prompt Guide

### 빠른 참조

```
bg-background · bg-card · bg-muted          text-title · text-foreground · text-muted-foreground
bg-primary → hover:bg-primary-hover         disabled:bg-disabled  (opacity 금지)
border-border · focus:border-ring+ring-3    text-destructive (오류·파괴 전용, 유일한 비청록)
shadow-elevation-1~4 (하나만)               rounded-lg 버튼 / -xl 카드 / -full 배지
간격 1·2·4·6·10·16 (4·8·16·24·40·64px)      font-sans 본문 / font-mono 통계
```

### 예시 프롬프트

1. "DESIGN.md 기준으로 오늘의 목표와 연속 기록을 보여주는 대시보드 카드를 만들어줘. ④의 신규 컴포넌트 파생 규칙을 따르고, 스트릭 숫자는 Stat 스케일로."
2. "DESIGN.md의 Input·Button 규정 그대로 독서 기록 입력 폼을 만들어줘. `FormInput`을 쓰고 에러 상태까지 포함해줘."
3. "DESIGN.md ⑥의 elevation 4단계와 ⑤의 z-modal을 써서 삭제 확인 다이얼로그를 만들어줘. 파괴적 액션이니 버튼은 `destructive` variant로."

### 유지 원칙

- 이 문서와 `globals.css`는 한 커밋에서 함께 바뀐다. 문서만 고치거나 코드만 고치지 않는다.
- 컴포넌트를 새로 만들면서 ④에 없는 규격을 정했다면, 그 규격을 여기 추가한 뒤 커밋한다.
- `AGENTS.md`(행동·코딩 규칙)와 역할이 다르다. 이 문서는 오직 시각적 외형만 담당한다.
