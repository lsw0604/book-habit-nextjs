"use client";

import {
  BookOpenIcon,
  BookmarkIcon,
  CheckCheckIcon,
  CheckIcon,
  ChevronDownIcon,
  SearchIcon,
  type LucideIcon,
} from "lucide-react";
import { useId, useState, type KeyboardEvent } from "react";

import { cn } from "@/shared/lib";
import {
  Button,
  FieldError,
  FormInput,
  FormSelect,
  Input,
  Label,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
  inputShellClassName,
} from "@/shared/ui";

import {
  Story,
  StorybookView,
  type ComponentDoc,
  type DemoPage,
  type RecipePage,
} from "./demo-storybook";

/**
 * `shared/ui`의 select 계열을 스토리북 형식으로 보여주는 쇼케이스 화면.
 * `input-demo-view`와 같은 틀(`demo-storybook`)을 쓰고, 구성도 같다:
 *
 * - 컴포넌트 문서: `Select`(프리미티브 묶음), `FormSelect`
 * - 조합 예시: 두 컴포넌트를 실제로 어떻게 엮는지
 * - 패턴: 이 프로젝트와 무관하게 셀렉트에서 흔히 쓰는 조합. 기존 컴포넌트로
 *   안 되는 것은 이 파일 안에 새로 만들었다(`standalone: true`)
 */

interface Option<TValue extends string | number = string> {
  label: string;
  value: TValue;
  description?: string;
}

const SORT_OPTIONS: Option[] = [
  { label: "최신순", value: "recent" },
  { label: "제목순", value: "title" },
  { label: "저자순", value: "author" },
];

const STATUS_OPTIONS: Option[] = [
  { label: "읽고 싶음", value: "wish" },
  { label: "읽는 중", value: "reading" },
  { label: "다 읽음", value: "done" },
];

const STATUS_OPTIONS_WITH_DESCRIPTION: Option[] = [
  {
    label: "읽고 싶음",
    value: "wish",
    description: "서재에 담아 두고 아직 펼치지 않은 책",
  },
  {
    label: "읽는 중",
    value: "reading",
    description: "독서 기록이 쌓이고 진행률이 보여요",
  },
  {
    label: "다 읽음",
    value: "done",
    description: "별점을 매기고 다시 읽을 수 있어요",
  },
];

const GENRE_GROUPS = [
  {
    label: "문학",
    options: [
      { label: "소설", value: "novel" },
      { label: "시", value: "poem" },
      { label: "에세이", value: "essay" },
    ],
  },
  {
    label: "비문학",
    options: [
      { label: "인문", value: "humanities" },
      { label: "과학", value: "science" },
      { label: "경제·경영", value: "business" },
    ],
  },
];

const GENRE_OPTIONS: Option[] = GENRE_GROUPS.flatMap((group) => group.options);

const YEAR_OPTIONS: Option<number>[] = Array.from({ length: 30 }, (_, i) => ({
  label: `${2026 - i}년`,
  value: 2026 - i,
}));

const MONTH_OPTIONS: Option<number>[] = Array.from({ length: 12 }, (_, i) => ({
  label: `${i + 1}월`,
  value: i + 1,
}));

/** 여러 스토리가 같이 쓰는 가장 단순한 셀렉트 */
function SimpleSelect({
  label,
  options,
  defaultValue,
  placeholder,
  disabled,
  invalid,
  className,
}: {
  label: string;
  options: Option[];
  defaultValue: string | null;
  placeholder?: string;
  disabled?: boolean;
  invalid?: boolean;
  className?: string;
}) {
  const [value, setValue] = useState<string | null>(defaultValue);

  return (
    <Select
      value={value}
      onValueChange={setValue}
      items={options}
      disabled={disabled}
    >
      <SelectTrigger
        aria-label={label}
        aria-invalid={invalid}
        className={className}
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/* ========================================================================== */
/* 컴포넌트 문서                                                               */
/* ========================================================================== */

function SelectStories() {
  const [genre, setGenre] = useState<string | null>("novel");
  const [status, setStatus] = useState<string | null>("reading");
  const [described, setDescribed] = useState<string | null>(null);

  return (
    <>
      <Story name="기본">
        <SimpleSelect
          label="정렬"
          options={SORT_OPTIONS}
          defaultValue="recent"
          className="w-full"
        />
      </Story>
      <Story name="값 없음 (placeholder)">
        <SimpleSelect
          label="독서 상태"
          options={STATUS_OPTIONS}
          defaultValue={null}
          placeholder="상태를 골라 주세요"
          className="w-full"
        />
      </Story>
      <Story name="그룹과 구분선" value={JSON.stringify(genre)}>
        <Select value={genre} onValueChange={setGenre} items={GENRE_OPTIONS}>
          <SelectTrigger aria-label="분류" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {GENRE_GROUPS.map((group, index) => (
              <SelectGroup key={group.label}>
                {index > 0 && <SelectSeparator />}
                <SelectLabel>{group.label}</SelectLabel>
                {group.options.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            ))}
          </SelectContent>
        </Select>
      </Story>
      <Story name="설명이 붙은 항목" value={JSON.stringify(described)}>
        <Select
          value={described}
          onValueChange={setDescribed}
          items={STATUS_OPTIONS_WITH_DESCRIPTION}
        >
          <SelectTrigger aria-label="독서 상태" className="w-full">
            <SelectValue placeholder="상태를 골라 주세요" />
          </SelectTrigger>
          <SelectContent>
            {STATUS_OPTIONS_WITH_DESCRIPTION.map((option) => (
              <SelectItem
                key={option.value}
                value={option.value}
                description={option.description}
              >
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Story>
      <Story name="고를 수 없는 항목" value={JSON.stringify(status)}>
        <Select value={status} onValueChange={setStatus} items={STATUS_OPTIONS}>
          <SelectTrigger aria-label="독서 상태" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUS_OPTIONS.map((option) => (
              <SelectItem
                key={option.value}
                value={option.value}
                disabled={option.value === "done"}
              >
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Story>
      <Story name="긴 목록 (스크롤)">
        <SimpleSelect
          label="출간 연도"
          options={YEAR_OPTIONS.map((option) => ({
            label: option.label,
            value: String(option.value),
          }))}
          defaultValue="2026"
          className="w-full"
        />
      </Story>
      <Story name="에러 (aria-invalid)">
        <SimpleSelect
          label="독서 상태"
          options={STATUS_OPTIONS}
          defaultValue={null}
          placeholder="상태를 골라 주세요"
          invalid
          className="w-full"
        />
      </Story>
      <Story name="비활성">
        <SimpleSelect
          label="정렬"
          options={SORT_OPTIONS}
          defaultValue="recent"
          disabled
          className="w-full"
        />
      </Story>
      <Story name="폭: 내용만큼 (기본값 w-fit)">
        <SimpleSelect
          label="정렬"
          options={SORT_OPTIONS}
          defaultValue="recent"
        />
      </Story>
    </>
  );
}

function FormSelectStories() {
  const [sort, setSort] = useState("recent");
  const [status, setStatus] = useState("wish");
  const [year, setYear] = useState(2026);
  const [described, setDescribed] = useState("reading");

  return (
    <>
      <Story name="기본" value={JSON.stringify(sort)}>
        <FormSelect
          id="demo-form-select-default"
          label="정렬"
          value={sort}
          onChange={(value) => value && setSort(value)}
          options={SORT_OPTIONS}
        />
      </Story>
      <Story name="숫자 값" value={JSON.stringify(year)}>
        <FormSelect
          id="demo-form-select-number"
          label="출간 연도"
          value={year}
          onChange={(value) => value && setYear(value)}
          options={YEAR_OPTIONS}
        />
      </Story>
      <Story name="설명이 붙은 선택지" value={JSON.stringify(described)}>
        <FormSelect
          id="demo-form-select-description"
          label="독서 상태"
          value={described}
          onChange={(value) => value && setDescribed(value)}
          options={STATUS_OPTIONS_WITH_DESCRIPTION}
        />
      </Story>
      <Story name="에러">
        <FormSelect
          id="demo-form-select-error"
          label="독서 상태"
          value={status}
          onChange={(value) => value && setStatus(value)}
          options={STATUS_OPTIONS}
          error="이 책은 아직 그 상태로 바꿀 수 없어요."
        />
      </Story>
      <Story name="비활성">
        <FormSelect
          id="demo-form-select-disabled"
          label="정렬"
          value="recent"
          onChange={() => {}}
          options={SORT_OPTIONS}
          disabled
        />
      </Story>
    </>
  );
}

const DOCS: ComponentDoc[] = [
  {
    id: "select",
    group: "Selects",
    name: "Select",
    path: "shared/ui/select/select.tsx",
    summary:
      "목록에서 하나를 고르는 프리미티브 묶음. Select · SelectTrigger · SelectValue · SelectContent · SelectItem을 직접 조립합니다. 라벨과 에러 문구가 필요하면 FormSelect를 씁니다.",
    Stories: SelectStories,
    a11y: [
      "트리거는 combobox 역할로 읽힙니다. 라벨을 포함하지 않으므로 <label htmlFor>로 SelectTrigger의 id에 연결하거나 aria-label을 줘야 합니다.",
      "Enter · Space · ↑ · ↓로 열고, 화살표로 옮기고, Enter로 고르고, Esc로 닫습니다. 글자를 치면 그 글자로 시작하는 항목으로 이동합니다.",
      "에러는 SelectTrigger의 aria-invalid로 켭니다. 문구는 따로 그려야 합니다.",
      "Select에 items를 넘겨야 닫힌 상태에서 값 대신 라벨이 보입니다. 안 넘기면 value가 그대로 나옵니다.",
      "name을 주면 숨은 input이 생겨 네이티브 폼 제출에 값이 실립니다.",
      "고른 항목은 색을 칠하지 않고 굵은 글씨와 오른쪽 체크로 표시합니다. 가리키는 항목만 회색 면이 깔립니다.",
      "목록이 열리면 트리거의 펼침 화살표가 위로 뒤집힙니다.",
    ],
    props: [
      {
        name: "Select: value",
        type: "Value | null",
        defaultValue: "—",
        description: "고른 값. null이면 placeholder가 보입니다.",
      },
      {
        name: "Select: onValueChange",
        type: "(value: Value | null) => void",
        defaultValue: "—",
        description: "값이 바뀔 때 불립니다.",
      },
      {
        name: "Select: items",
        type: "{ label, value }[]",
        defaultValue: "—",
        description: "값 → 라벨 대응. 닫힌 상태의 표시에 쓰입니다.",
      },
      {
        name: "Select: multiple",
        type: "boolean",
        defaultValue: "false",
        description: "여러 개를 고릅니다. value가 배열이 됩니다.",
      },
      {
        name: "Select: disabled",
        type: "boolean",
        defaultValue: "false",
        description: "전체를 막습니다.",
      },
      {
        name: "SelectTrigger: variant",
        type: '"default" | "toolbar"',
        defaultValue: '"default"',
        description:
          "default는 Input과 같은 42px 상자, toolbar는 목록 위 정렬처럼 툴바에 놓는 테두리 없는 32px 트리거입니다.",
      },
      {
        name: "SelectTrigger: className",
        type: "string",
        defaultValue: "w-fit",
        description: "폭은 기본이 내용만큼입니다. 채우려면 w-full을 줍니다.",
      },
      {
        name: "SelectValue: placeholder",
        type: "ReactNode",
        defaultValue: "—",
        description: "값이 없을 때 보이는 글자.",
      },
      {
        name: "SelectValue: children",
        type: "(value) => ReactNode",
        defaultValue: "—",
        description: "닫힌 상태의 표시를 직접 그립니다.",
      },
      {
        name: "SelectContent: alignItemWithTrigger",
        type: "boolean",
        defaultValue: "true",
        description:
          "고른 항목이 트리거 위에 겹쳐 열립니다. false면 아래로 펼쳐집니다.",
      },
      {
        name: "SelectItem: value",
        type: "Value",
        defaultValue: "필수",
        description: "이 항목의 값.",
      },
      {
        name: "SelectItem: description",
        type: "ReactNode",
        defaultValue: "—",
        description:
          "목록에서만 라벨 아래에 보이는 설명. 트리거에는 라벨만 나옵니다. 고른 항목도 설명은 굵게 하지 않습니다.",
      },
      {
        name: "SelectItem: disabled",
        type: "boolean",
        defaultValue: "false",
        description: "이 항목만 고를 수 없게 합니다.",
      },
    ],
    propsNote:
      "묶기에는 SelectGroup · SelectLabel · SelectSeparator를 씁니다. @base-ui/react의 Select를 감싼 것이라 그쪽 props를 그대로 받습니다.",
    screens: ["FormSelect 내부"],
  },
  {
    id: "form-select",
    group: "Selects",
    name: "FormSelect",
    path: "shared/ui/select/form-select.tsx",
    summary:
      "Label + Select + 에러 문구를 묶은 조합. options 배열만 넘기면 됩니다. FormInput의 셀렉트판이라 계약이 같습니다.",
    Stories: FormSelectStories,
    a11y: [
      "id로 라벨과 트리거를 연결합니다. label이 필수라 이름 없는 셀렉트가 생기지 않습니다.",
      "error가 있으면 aria-invalid가 켜지고, 문구가 aria-describedby(`{id}-error`)로 이어집니다.",
      "트리거가 항상 w-full이라 FormInput과 나란히 놓아도 폭과 높이(42px)가 맞습니다.",
    ],
    props: [
      {
        name: "id",
        type: "string",
        defaultValue: "필수",
        description: "라벨 연결과 에러 문구 id 생성에 씁니다.",
      },
      {
        name: "label",
        type: "string",
        defaultValue: "필수",
        description: "FormInput과 달리 필수입니다.",
      },
      {
        name: "value",
        type: "TValue (string | number)",
        defaultValue: "필수",
        description: "고른 값.",
      },
      {
        name: "onChange",
        type: "(value: TValue | null) => void",
        defaultValue: "필수",
        description: "값만 넘깁니다.",
      },
      {
        name: "options",
        type: "{ label: string; value: TValue; description?: string }[]",
        defaultValue: "필수",
        description:
          "선택지. label은 목록과 닫힌 상태에 함께 쓰이고, description은 목록에서만 라벨 아래에 보입니다.",
      },
      {
        name: "error",
        type: "string",
        defaultValue: "—",
        description: "있으면 에러 상태가 되고 문구가 아래에 나옵니다.",
      },
      {
        name: "disabled",
        type: "boolean",
        defaultValue: "false",
        description: "전체를 막습니다.",
      },
      {
        name: "className",
        type: "string",
        defaultValue: "—",
        description: "바깥 wrapper에 붙습니다.",
      },
      {
        name: "triggerClassName",
        type: "string",
        defaultValue: "—",
        description: "트리거에 붙습니다.",
      },
    ],
    propsNote:
      "placeholder · 그룹 · 다중 선택 · 값 표시 바꾸기는 받지 않습니다. 필요하면 Select를 직접 조립합니다.",
    screens: ["책 검색 필터", "독서 목표 만들기"],
  },
];

/* ========================================================================== */
/* 조합 예시 — Select로                                                        */
/* ========================================================================== */

function ManualFieldExample() {
  const id = useId();
  const errorId = `${id}-error`;
  const [value, setValue] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);
  const error = touched && !value ? "독서 상태를 골라 주세요." : undefined;

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>독서 상태</Label>
      <Select
        value={value}
        onValueChange={setValue}
        items={STATUS_OPTIONS}
        // 열었다 닫으면 "건드렸다"로 본다
        onOpenChange={(open) => !open && setTouched(true)}
      >
        <SelectTrigger
          id={id}
          className="w-full"
          aria-invalid={!!error}
          aria-describedby={error ? errorId : undefined}
        >
          <SelectValue placeholder="상태를 골라 주세요" />
        </SelectTrigger>
        <SelectContent>
          {STATUS_OPTIONS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {error && <FieldError id={errorId}>{error}</FieldError>}
    </div>
  );
}

const CLEARABLE_ITEMS = [{ label: "분류 없음", value: null }, ...GENRE_OPTIONS];

function ClearableExample() {
  const [genre, setGenre] = useState<string | null>("novel");

  return (
    <div className="flex flex-col gap-2">
      <Select value={genre} onValueChange={setGenre} items={CLEARABLE_ITEMS}>
        <SelectTrigger aria-label="분류" className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {CLEARABLE_ITEMS.map((option) => (
            <SelectItem key={option.value ?? "none"} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <p className="tabular-nums text-xs leading-[1.4] text-muted-foreground">
        값: {JSON.stringify(genre)}
      </p>
    </div>
  );
}

function InlineFilterExample() {
  return (
    <div className="flex items-center justify-between gap-4">
      <p className="text-sm leading-normal text-muted-foreground tabular-nums">
        책 24권
      </p>
      <Select defaultValue="recent" items={SORT_OPTIONS}>
        <SelectTrigger variant="toolbar" aria-label="정렬">
          <SelectValue />
        </SelectTrigger>
        <SelectContent align="end" alignItemWithTrigger={false}>
          {SORT_OPTIONS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

function DropdownBelowExample() {
  return (
    <Select defaultValue="essay" items={GENRE_OPTIONS}>
      <SelectTrigger aria-label="분류" className="w-full">
        <SelectValue />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false}>
        {GENRE_OPTIONS.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/* ========================================================================== */
/* 조합 예시 — FormSelect로                                                    */
/* ========================================================================== */

function TwoColumnExample() {
  const [year, setYear] = useState(2026);
  const [month, setMonth] = useState(8);

  return (
    <div className="grid grid-cols-2 items-start gap-4">
      <FormSelect
        id="recipe-select-year"
        label="연도"
        value={year}
        onChange={(value) => value && setYear(value)}
        options={YEAR_OPTIONS}
      />
      <FormSelect
        id="recipe-select-month"
        label="월"
        value={month}
        onChange={(value) => value && setMonth(value)}
        options={MONTH_OPTIONS}
      />
    </div>
  );
}

function DependentExample() {
  const [group, setGroup] = useState(GENRE_GROUPS[0].label);
  const subOptions =
    GENRE_GROUPS.find((item) => item.label === group)?.options ?? [];
  const [genre, setGenre] = useState(subOptions[0].value);

  return (
    <div className="grid grid-cols-2 items-start gap-4">
      <FormSelect
        id="recipe-select-group"
        label="큰 분류"
        value={group}
        onChange={(value) => {
          if (!value) return;
          setGroup(value);
          // 큰 분류가 바뀌면 세부 분류는 새 목록의 첫 항목으로 되돌린다
          const next = GENRE_GROUPS.find((item) => item.label === value);
          if (next) setGenre(next.options[0].value);
        }}
        options={GENRE_GROUPS.map(({ label }) => ({ label, value: label }))}
      />
      <FormSelect
        id="recipe-select-genre"
        label="세부 분류"
        value={genre}
        onChange={(value) => value && setGenre(value)}
        options={subOptions}
      />
    </div>
  );
}

function WithFormInputExample() {
  const [status, setStatus] = useState("reading");

  return (
    <div className="grid grid-cols-[1fr_9rem] items-start gap-4">
      <FormInput id="recipe-select-title" label="제목" defaultValue="데미안" />
      <FormSelect
        id="recipe-select-status"
        label="상태"
        value={status}
        onChange={(value) => value && setStatus(value)}
        options={STATUS_OPTIONS}
      />
    </div>
  );
}

function SubmitValidationExample() {
  const [status, setStatus] = useState("wish");
  const [page, setPage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  // "다 읽음"이 아닌데 쪽수가 비어 있으면 막는다 — 두 필드가 얽힌 검증
  const pageError =
    submitted && status === "reading" && !page
      ? "읽는 중이면 지금 쪽수를 적어 주세요."
      : undefined;

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        setSubmitted(true);
      }}
    >
      <FormSelect
        id="recipe-select-submit-status"
        label="상태"
        value={status}
        onChange={(value) => value && setStatus(value)}
        options={STATUS_OPTIONS}
      />
      <FormInput
        id="recipe-select-submit-page"
        label="지금 쪽수"
        inputMode="numeric"
        value={page}
        onChange={(e) => setPage(e.target.value.replace(/\D/g, ""))}
        disabled={status !== "reading"}
        error={pageError}
      />
      <Button type="submit" className="self-start">
        저장
      </Button>
    </form>
  );
}

const RECIPE_PAGES: RecipePage[] = [
  {
    id: "recipes-select",
    group: "조합 예시",
    name: "Select로",
    summary:
      "placeholder, 값 비우기, 그룹, 펼치는 방향처럼 FormSelect가 받지 않는 것이 필요할 때 직접 조립합니다. 연결(id, aria-*)도 직접 합니다.",
    recipes: [
      {
        title: "라벨과 에러를 직접 연결",
        uses: "Label + Select + FieldError",
        description:
          "FormSelect가 안에서 하는 일을 손으로 풀어 쓴 모습입니다. placeholder가 필요해서 직접 조립했습니다. 열었다가 고르지 않고 닫으면 에러가 뜹니다.",
        Example: ManualFieldExample,
        code: `<Label htmlFor={id}>독서 상태</Label>
<Select value={value} onValueChange={setValue} items={STATUS_OPTIONS}>
  <SelectTrigger
    id={id}
    className="w-full"
    aria-invalid={!!error}
    aria-describedby={error ? errorId : undefined}
  >
    <SelectValue placeholder="상태를 골라 주세요" />
  </SelectTrigger>
  <SelectContent>
    {STATUS_OPTIONS.map((option) => (
      <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
    ))}
  </SelectContent>
</Select>
{error && <FieldError id={errorId}>{error}</FieldError>}`,
      },
      {
        title: "값을 비울 수 있게",
        uses: "Select + 값이 null인 항목",
        description:
          '셀렉트는 한 번 고르면 되돌릴 방법이 없습니다. 값이 null인 항목을 목록 맨 위에 두면 "없음"으로 되돌릴 수 있습니다.',
        Example: ClearableExample,
        code: `const items = [{ label: "분류 없음", value: null }, ...GENRE_OPTIONS];

<Select value={genre} onValueChange={setGenre} items={items}>
  <SelectTrigger aria-label="분류" className="w-full">
    <SelectValue />
  </SelectTrigger>
  <SelectContent>
    {items.map((option) => (
      <SelectItem key={option.value ?? "none"} value={option.value}>{option.label}</SelectItem>
    ))}
  </SelectContent>
</Select>`,
      },
      {
        title: "목록 위의 정렬 셀렉트",
        uses: "SelectTrigger(variant=toolbar)",
        description:
          "툴바형 트리거는 테두리 없이 32px로 목록 위에 조용히 놓입니다. 보이는 라벨이 없으니 aria-label을 줍니다. 화면 오른쪽 끝에 있으므로 목록은 트리거 아래에서 오른쪽에 맞춰 엽니다.",
        Example: InlineFilterExample,
        code: `<Select defaultValue="recent" items={SORT_OPTIONS}>
  <SelectTrigger variant="toolbar" aria-label="정렬">
    <SelectValue />
  </SelectTrigger>
  <SelectContent align="end" alignItemWithTrigger={false}>
    {/* SelectItem … */}
  </SelectContent>
</Select>`,
      },
      {
        title: "아래로 펼치기",
        uses: "SelectContent(alignItemWithTrigger=false)",
        description:
          "기본은 고른 항목이 트리거 위에 겹쳐 열립니다(macOS 방식). 드롭다운처럼 트리거 아래로 펼치려면 끕니다.",
        Example: DropdownBelowExample,
        code: `<SelectContent alignItemWithTrigger={false}>
  {/* SelectItem … */}
</SelectContent>`,
      },
    ],
  },
  {
    id: "recipes-form-select",
    group: "조합 예시",
    name: "FormSelect로",
    summary:
      "라벨이 위, 에러가 아래인 표준 필드. options 배열만 넘기면 되고, FormInput과 계약이 같아 섞어 쓰기 좋습니다.",
    recipes: [
      {
        title: "두 칸 나란히",
        uses: "grid + FormSelect × 2",
        description: "연도와 월처럼 짝을 이루는 선택. 숫자 값을 그대로 씁니다.",
        Example: TwoColumnExample,
        code: `<div className="grid grid-cols-2 items-start gap-4">
  <FormSelect id="year" label="연도" value={year} onChange={(v) => v && setYear(v)} options={YEAR_OPTIONS} />
  <FormSelect id="month" label="월" value={month} onChange={(v) => v && setMonth(v)} options={MONTH_OPTIONS} />
</div>`,
      },
      {
        title: "앞 선택에 따라 달라지는 목록",
        uses: "FormSelect × 2 (종속)",
        description:
          "큰 분류를 바꾸면 세부 분류의 목록이 바뀝니다. 이때 세부 분류 값도 새 목록의 첫 항목으로 되돌려야, 목록에 없는 값이 남지 않습니다.",
        Example: DependentExample,
        code: `<FormSelect
  id="group"
  label="큰 분류"
  value={group}
  onChange={(value) => {
    if (!value) return;
    setGroup(value);
    setGenre(optionsOf(value)[0].value);   // 세부 분류를 같이 되돌린다
  }}
  options={groupOptions}
/>
<FormSelect id="genre" label="세부 분류" value={genre} onChange={...} options={optionsOf(group)} />`,
      },
      {
        title: "FormInput과 한 줄",
        uses: "grid + FormInput + FormSelect",
        description:
          "둘 다 라벨이 위, 높이가 42px이라 그대로 맞습니다. 셀렉트 칸에는 고정 폭을 줍니다.",
        Example: WithFormInputExample,
        code: `<div className="grid grid-cols-[1fr_9rem] items-start gap-4">
  <FormInput id="title" label="제목" defaultValue="데미안" />
  <FormSelect id="status" label="상태" value={status} onChange={...} options={STATUS_OPTIONS} />
</div>`,
      },
      {
        title: "선택에 따라 다른 필드를 켜고 끄기",
        uses: "form + FormSelect + FormInput",
        description:
          '"읽는 중"일 때만 쪽수 입력이 켜지고, 비운 채 저장하면 에러가 뜹니다. 상태를 "읽는 중"으로 바꾸고 저장을 눌러 보세요.',
        Example: SubmitValidationExample,
        code: `<FormSelect id="status" label="상태" value={status} onChange={...} options={STATUS_OPTIONS} />
<FormInput
  id="page"
  label="지금 쪽수"
  value={page}
  onChange={...}
  disabled={status !== "reading"}
  error={submitted && status === "reading" && !page ? "읽는 중이면 지금 쪽수를 적어 주세요." : undefined}
/>`,
      },
    ],
  },
];

/* ========================================================================== */
/* 패턴                                                                        */
/* ========================================================================== */

const STATUS_ICONS: Record<string, LucideIcon> = {
  wish: BookmarkIcon,
  reading: BookOpenIcon,
  done: CheckCheckIcon,
};

function IconValueExample() {
  const [status, setStatus] = useState<string | null>("reading");

  return (
    <Select value={status} onValueChange={setStatus} items={STATUS_OPTIONS}>
      <SelectTrigger aria-label="독서 상태" className="w-full">
        <SelectValue>
          {(value: string | null) => {
            const option = STATUS_OPTIONS.find((item) => item.value === value);
            if (!option) return "상태를 골라 주세요";

            const Icon = STATUS_ICONS[option.value];
            return (
              <>
                <Icon
                  className="size-4 text-muted-foreground"
                  aria-hidden="true"
                />
                {option.label}
              </>
            );
          }}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {STATUS_OPTIONS.map((option) => {
          const Icon = STATUS_ICONS[option.value];

          return (
            <SelectItem key={option.value} value={option.value}>
              <Icon
                className="size-4 text-muted-foreground"
                aria-hidden="true"
              />
              {option.label}
            </SelectItem>
          );
        })}
      </SelectContent>
    </Select>
  );
}

function PrefixValueExample() {
  const [sort, setSort] = useState<string | null>("recent");

  return (
    <Select value={sort} onValueChange={setSort} items={SORT_OPTIONS}>
      <SelectTrigger aria-label="정렬">
        <SelectValue>
          {(value: string | null) => (
            <>
              <span className="text-muted-foreground">정렬</span>
              {SORT_OPTIONS.find((item) => item.value === value)?.label}
            </>
          )}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {SORT_OPTIONS.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function MultipleExample() {
  const [genres, setGenres] = useState<string[]>(["novel", "essay"]);

  return (
    <div className="flex flex-col gap-2">
      <Select
        multiple
        value={genres}
        onValueChange={setGenres}
        items={GENRE_OPTIONS}
      >
        <SelectTrigger aria-label="분류 (여러 개)" className="w-full">
          <SelectValue>
            {(value: string[]) => {
              if (value.length === 0) return "분류를 골라 주세요";

              const first = GENRE_OPTIONS.find(
                (item) => item.value === value[0],
              )?.label;
              return value.length === 1
                ? first
                : `${first} 외 ${value.length - 1}개`;
            }}
          </SelectValue>
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false}>
          {GENRE_OPTIONS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <p className="tabular-nums text-xs leading-[1.4] text-muted-foreground">
        값: {JSON.stringify(genres)}
      </p>
    </div>
  );
}

const AUTHORS = [
  "헤르만 헤세",
  "프란츠 카프카",
  "알베르 카뮈",
  "표도르 도스토옙스키",
  "버지니아 울프",
  "한강",
  "김영하",
  "박완서",
];

/**
 * [새로 만듦] 검색할 수 있는 셀렉트.
 *
 * `Select`는 글자를 치면 그 글자로 **시작하는** 항목으로 건너뛸 뿐, 목록을
 * 걸러내지는 못한다. 선택지가 많으면 Popover 안에 검색 입력과 목록을 직접 둔다.
 * 트리거는 껍데기 규정(`inputShellClassName`)을 빌려 다른 입력과 같은 모양·높이로 맞췄다.
 *
 * 포커스는 검색 입력에 두고(`aria-activedescendant`), 위아래 화살표로 옮겨 Enter로 고른다.
 */
function SearchableSelectExample() {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState<string | null>("헤르만 헤세");
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const keyword = query.trim();
  const matches = keyword
    ? AUTHORS.filter((author) => author.includes(keyword))
    : AUTHORS;

  const pick = (author: string) => {
    setValue(author);
    setOpen(false);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing || matches.length === 0) return;

    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActiveIndex((prev) => (prev + step + matches.length) % matches.length);
    }
    if (e.key === "Enter") {
      e.preventDefault();
      pick(matches[Math.min(activeIndex, matches.length - 1)]);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <Popover
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          // 열 때마다 검색어와 활성 항목을 처음으로 되돌린다
          if (next) {
            setQuery("");
            setActiveIndex(0);
          }
        }}
      >
        <PopoverTrigger
          aria-label={`저자: ${value ?? "선택 안 함"}`}
          className={cn(
            inputShellClassName,
            "w-full justify-between gap-2 text-left outline-none",
          )}
        >
          <span className={cn("truncate", !value && "text-placeholder")}>
            {value ?? "저자를 골라 주세요"}
          </span>
          <ChevronDownIcon
            className={cn(
              "size-4 shrink-0 text-muted-foreground transition-transform duration-160 motion-reduce:transition-none",
              open && "rotate-180",
            )}
            aria-hidden="true"
          />
        </PopoverTrigger>
        <PopoverContent
          align="start"
          className="flex w-(--anchor-width) flex-col gap-1.5 p-1.5"
        >
          <Input
            role="combobox"
            aria-label="저자 검색"
            aria-expanded
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={
              matches.length ? `${listId}-${activeIndex}` : undefined
            }
            autoFocus
            placeholder="저자 검색"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleKeyDown}
            leftSlot={<SearchIcon className="size-4" aria-hidden="true" />}
          />
          {matches.length === 0 ? (
            <p className="px-2.5 py-2 text-sm leading-normal text-muted-foreground">
              찾는 저자가 없어요.
            </p>
          ) : (
            <ul
              id={listId}
              role="listbox"
              aria-label="저자"
              className="max-h-56 overflow-y-auto"
            >
              {matches.map((author, index) => (
                <li
                  key={author}
                  id={`${listId}-${index}`}
                  role="option"
                  aria-selected={author === value}
                  // SelectItem과 같은 규격: 40px, 고른 항목은 600 + 로즈 체크
                  className={cn(
                    "flex min-h-10 cursor-default items-center justify-between gap-2 rounded-md px-2.5 text-[0.9375rem]",
                    author === value && "font-semibold",
                    // 다크에서는 --accent와 목록 지면이 같은 색이라 떠오른 칩 색을 얹는다
                    index === activeIndex && "bg-accent dark:bg-raised",
                  )}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    pick(author);
                  }}
                  onMouseEnter={() => setActiveIndex(index)}
                >
                  {author}
                  {author === value && (
                    <CheckIcon
                      className="size-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                  )}
                </li>
              ))}
            </ul>
          )}
        </PopoverContent>
      </Popover>
      <p className="tabular-nums text-xs leading-[1.4] text-muted-foreground">
        값: {JSON.stringify(value)}
      </p>
    </div>
  );
}

/**
 * [새로 만듦] 네이티브 `<select>`.
 *
 * `Select`는 목록을 직접 그리는 커스텀 컴포넌트다. 모바일에서 OS의 휠 선택기를
 * 쓰고 싶거나, JS 없이도 동작해야 하는 폼이면 네이티브가 낫다. 모양만 `Input`
 * 규정에 맞추고 화살표를 직접 얹었다. 목록의 모양은 OS가 그리므로 바꿀 수 없다.
 */
function NativeSelectExample() {
  const id = useId();
  const [value, setValue] = useState("reading");

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>독서 상태</Label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className={cn(
            // Input 껍데기(inputShellClassName)와 같은 42px
            "w-full appearance-none rounded-md border border-input bg-background py-2 pr-10 pl-3 text-base leading-6 transition-colors outline-none md:text-[0.9375rem]",
            "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20",
            "disabled:cursor-not-allowed disabled:border-transparent disabled:bg-disabled disabled:text-disabled-foreground",
          )}
        >
          {STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDownIcon
          className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
      </div>
      <p className="tabular-nums text-xs leading-[1.4] text-muted-foreground">
        값: {JSON.stringify(value)}
      </p>
    </div>
  );
}

/**
 * [새로 만듦] 세그먼트 컨트롤.
 *
 * 선택지가 2~4개면 셀렉트로 숨기지 않고 전부 펼쳐 두는 편이 낫다 — 한 번의
 * 클릭으로 바뀌고, 무엇을 고를 수 있는지 열어 보지 않아도 보인다.
 * 라디오 그룹으로 읽히고, 좌우 화살표로 옮긴다(포커스는 고른 칸 하나에만 간다).
 */
function SegmentedExample() {
  const [value, setValue] = useState("reading");

  const move = (step: number) => {
    const index = STATUS_OPTIONS.findIndex((option) => option.value === value);
    const next =
      STATUS_OPTIONS[
        (index + step + STATUS_OPTIONS.length) % STATUS_OPTIONS.length
      ];

    setValue(next.value);
    document.getElementById(`segment-${next.value}`)?.focus();
  };

  return (
    <div className="flex flex-col gap-2">
      <div
        role="radiogroup"
        aria-label="독서 상태"
        className="inline-flex self-start rounded-md bg-muted p-[3px]"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowDown") {
            e.preventDefault();
            move(1);
          }
          if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
            e.preventDefault();
            move(-1);
          }
        }}
      >
        {STATUS_OPTIONS.map((option) => {
          const selected = option.value === value;

          return (
            <button
              key={option.value}
              id={`segment-${option.value}`}
              type="button"
              role="radio"
              aria-checked={selected}
              tabIndex={selected ? 0 : -1}
              onClick={() => setValue(option.value)}
              // 회색 트랙 위에서 고른 칸만 흰 칩 + Raised로 떠오른다. 로즈는 쓰지 않는다.
              className={cn(
                "flex h-7 items-center rounded-sm px-3 text-[0.8125rem] font-semibold transition-colors duration-120 outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none pointer-coarse:h-10",
                selected
                  ? "bg-raised text-foreground shadow-raised"
                  : "text-foreground-variant hover:text-foreground",
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>
      <p className="tabular-nums text-xs leading-[1.4] text-muted-foreground">
        값: {JSON.stringify(value)}
      </p>
    </div>
  );
}

const PATTERN_PAGES: RecipePage[] = [
  {
    id: "patterns-select-value",
    group: "패턴",
    name: "1. 값 표시 바꾸기",
    summary:
      "닫힌 상태에서 무엇을 보여줄지 바꾸는 조합. SelectValue의 children에 함수를 넘겨 직접 그립니다.",
    recipes: [
      {
        title: "아이콘이 붙은 값",
        uses: "SelectValue(children) + 아이콘이 든 SelectItem",
        description:
          "목록과 닫힌 상태 양쪽에 같은 아이콘을 둡니다. 아이콘은 장식이라 aria-hidden을 주고, 뜻은 글자가 전합니다.",
        Example: IconValueExample,
        code: `<SelectValue>
  {(value) => {
    const option = STATUS_OPTIONS.find((item) => item.value === value);
    const Icon = STATUS_ICONS[option.value];
    return (
      <>
        <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
        {option.label}
      </>
    );
  }}
</SelectValue>`,
      },
      {
        title: "이름이 안에 든 값",
        uses: "SelectValue(children)",
        description:
          '"정렬 최신순"처럼 무엇의 값인지를 트리거 안에 같이 씁니다. 라벨을 따로 둘 자리가 없는 필터 줄에 맞습니다.',
        Example: PrefixValueExample,
        code: `<SelectTrigger aria-label="정렬">
  <SelectValue>
    {(value) => (
      <>
        <span className="text-muted-foreground">정렬</span>
        {SORT_OPTIONS.find((item) => item.value === value)?.label}
      </>
    )}
  </SelectValue>
</SelectTrigger>`,
      },
      {
        title: "여러 개 고르기",
        uses: "Select(multiple) + SelectValue(children)",
        description:
          'multiple을 켜면 값이 배열이 되고, 고를 때 목록이 닫히지 않습니다. 닫힌 상태에는 "소설 외 1개"처럼 요약해 보여줍니다.',
        Example: MultipleExample,
        code: `<Select multiple value={genres} onValueChange={setGenres} items={GENRE_OPTIONS}>
  <SelectTrigger aria-label="분류 (여러 개)" className="w-full">
    <SelectValue>
      {(value: string[]) =>
        value.length === 0
          ? "분류를 골라 주세요"
          : value.length === 1
            ? labelOf(value[0])
            : labelOf(value[0]) + " 외 " + (value.length - 1) + "개"
      }
    </SelectValue>
  </SelectTrigger>
  <SelectContent alignItemWithTrigger={false}>{/* SelectItem … */}</SelectContent>
</Select>`,
      },
    ],
  },
  {
    id: "patterns-select-alternative",
    group: "패턴",
    name: "2. 셀렉트로 안 되는 것",
    summary:
      "Select 컴포넌트로는 만들 수 없어서 새로 구현한 것들. 선택지의 수와 쓰는 환경에 따라 셀렉트 대신 고릅니다.",
    recipes: [
      {
        title: "검색할 수 있는 셀렉트",
        uses: "Popover + Input + 직접 만든 목록",
        standalone: true,
        description:
          "선택지가 많을 때. Select는 친 글자로 시작하는 항목으로 건너뛸 뿐 목록을 걸러내지 못합니다. 열면 검색 입력에 포커스가 가고, 화살표와 Enter로 고릅니다.",
        Example: SearchableSelectExample,
        code: `<Popover open={open} onOpenChange={setOpen}>
  <PopoverTrigger className={cn(inputShellClassName, "w-full justify-between gap-2")}>
    <span className="truncate">{value ?? "저자를 골라 주세요"}</span>
    <ChevronDownIcon className="size-4" aria-hidden="true" />
  </PopoverTrigger>
  <PopoverContent align="start" className="flex w-(--anchor-width) flex-col gap-1.5 p-1.5">
    <Input
      role="combobox"
      aria-controls={listId}
      aria-activedescendant={listId + "-" + activeIndex}
      autoFocus
      value={query}
      onChange={...}
      onKeyDown={handleKeyDown}   // ↑ ↓ Enter
      leftSlot={<SearchIcon className="size-4" aria-hidden="true" />}
    />
    <ul id={listId} role="listbox">
      {matches.map((author, index) => (
        <li id={listId + "-" + index} role="option" aria-selected={author === value} onMouseDown={...}>
          {author}
        </li>
      ))}
    </ul>
  </PopoverContent>
</Popover>`,
      },
      {
        title: "네이티브 select",
        uses: "select + Label",
        standalone: true,
        description:
          "모바일에서 OS의 선택기를 쓰고 싶거나 JS 없이도 동작해야 할 때. 닫힌 모양만 Input 규격(42px)에 맞췄고, 펼친 목록은 OS가 그립니다.",
        Example: NativeSelectExample,
        code: `<Label htmlFor={id}>독서 상태</Label>
<div className="relative">
  <select
    id={id}
    value={value}
    onChange={(e) => setValue(e.target.value)}
    className="w-full appearance-none rounded-md border border-input bg-background py-2 pr-10 pl-3 text-base leading-6 …"
  >
    {STATUS_OPTIONS.map((option) => (
      <option key={option.value} value={option.value}>{option.label}</option>
    ))}
  </select>
  <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2" aria-hidden="true" />
</div>`,
      },
      {
        title: "세그먼트 컨트롤",
        uses: "radiogroup + button",
        standalone: true,
        description:
          "선택지가 2~4개이고 고르는 즉시 보이는 것이 바뀌면 숨기지 않고 펼쳐 둡니다. 회색 트랙 위에서 고른 칸만 흰 칩으로 떠오릅니다. 라디오 그룹으로 읽히고 좌우 화살표로 옮깁니다.",
        Example: SegmentedExample,
        code: `<div role="radiogroup" aria-label="독서 상태" className="inline-flex rounded-md bg-muted p-[3px]" onKeyDown={handleArrows}>
  {STATUS_OPTIONS.map((option) => {
    const selected = option.value === value;
    return (
      <button
        key={option.value}
        type="button"
        role="radio"
        aria-checked={selected}
        tabIndex={selected ? 0 : -1}
        onClick={() => setValue(option.value)}
        className={cn(
          "flex h-7 items-center rounded-sm px-3 text-[0.8125rem] font-semibold",
          selected ? "bg-raised text-foreground shadow-raised" : "text-foreground-variant",
        )}
      >
        {option.label}
      </button>
    );
  })}
</div>`,
      },
    ],
  },
];

const PAGES: DemoPage[] = [...DOCS, ...RECIPE_PAGES, ...PATTERN_PAGES];

export function SelectDemoView() {
  return <StorybookView pages={PAGES} />;
}
