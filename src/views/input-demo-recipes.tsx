"use client";

import { format, isValid, parse } from "date-fns";
import {
  CalendarIcon,
  EyeIcon,
  EyeOffIcon,
  LoaderCircleIcon,
  LockIcon,
  PlusIcon,
  SearchIcon,
  XIcon,
} from "lucide-react";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";

import {
  Button,
  Calendar,
  FieldError,
  FormInput,
  Input,
  InputBase,
  InputIconButton,
  Label,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/shared/ui";

import type { RecipePage } from "./demo-storybook";

/**
 * `Input` · `InputBase` · `FormInput`을 어떻게 조합하는지 보여주는 예시 모음.
 *
 * 지금 화면에서 쓰이지 않는 조합도 일부러 넣었다 — "이런 입력이 필요하면
 * 어느 층에서 무엇을 붙이면 되는가"를 눈으로 보려는 용도다.
 *
 * 각 예시는 **동작하는 컴포넌트**와 **그 코드 문자열**을 따로 들고 있다.
 * 문자열은 손으로 적은 것이라, 예시를 고치면 `code`도 같이 고친다.
 */

/** 데모용 숫자 포매터 (YYYY-MM-DD). 넘치는 숫자는 자르고, 구분자는 뒤에 숫자가 있을 때만 넣는다 */
const formatDateDigits = (digits: string) => {
  const d = digits.slice(0, 8);
  if (d.length <= 4) return d;
  if (d.length <= 6) return `${d.slice(0, 4)}-${d.slice(4)}`;
  return `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6)}`;
};

/* -------------------------------------------------------------------------- */
/* Input으로 조합                                                              */
/* -------------------------------------------------------------------------- */

function ManualFieldExample() {
  const id = useId();
  const errorId = `${id}-error`;
  const [value, setValue] = useState("");
  const error = value.length > 10 ? "10자 이내로 입력해주세요." : undefined;

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>닉네임</Label>
      <Input
        id={id}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="10자 이내"
        aria-invalid={!!error}
        aria-describedby={error ? errorId : undefined}
      />
      {error && <FieldError id={errorId}>{error}</FieldError>}
    </div>
  );
}

function InputWithButtonExample() {
  const id = useId();
  const errorId = `${id}-error`;
  const [email, setEmail] = useState("book@");
  const [checked, setChecked] = useState(false);
  const error =
    checked && !email.includes(".")
      ? "이메일 형식이 올바르지 않습니다."
      : undefined;

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>이메일</Label>
      <div className="flex gap-2">
        <Input
          id={id}
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setChecked(false);
          }}
          aria-invalid={!!error}
          aria-describedby={error ? errorId : undefined}
        />
        <Button variant="secondary" onClick={() => setChecked(true)}>
          중복 확인
        </Button>
      </div>
      {error && <FieldError id={errorId}>{error}</FieldError>}
    </div>
  );
}

function RangeExample() {
  const id = useId();
  const [from, setFrom] = useState("12");
  const [to, setTo] = useState("48");

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-sm leading-none font-semibold">
        읽은 범위
      </legend>
      <div className="flex items-center gap-2">
        <Input
          id={`${id}-from`}
          aria-label="시작 쪽"
          inputMode="numeric"
          value={from}
          onChange={(e) => setFrom(e.target.value.replace(/\D/g, ""))}
        />
        <span aria-hidden="true" className="text-muted-foreground">
          ~
        </span>
        <Input
          id={`${id}-to`}
          aria-label="끝 쪽"
          inputMode="numeric"
          value={to}
          onChange={(e) => setTo(e.target.value.replace(/\D/g, ""))}
        />
      </div>
    </fieldset>
  );
}

function HorizontalLabelExample() {
  const id = useId();

  return (
    <div className="grid grid-cols-[5rem_1fr] items-center gap-4">
      <Label htmlFor={id}>출판사</Label>
      <Input id={id} defaultValue="민음사" />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* InputBase로 조합                                                            */
/* -------------------------------------------------------------------------- */

function SearchExample() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("데미안");

  return (
    <InputBase
      ref={inputRef}
      aria-label="책 검색"
      placeholder="책 제목, 저자"
      value={query}
      onChange={(e) => setQuery(e.target.value)}
      leftSlot={<SearchIcon className="size-4" aria-hidden="true" />}
      rightSlot={
        query && (
          <InputIconButton
            icon={XIcon}
            label="검색어 지우기"
            onClick={() => {
              setQuery("");
              inputRef.current?.focus();
            }}
          />
        )
      }
    />
  );
}

function LoadingSearchExample() {
  const [query, setQuery] = useState("");
  const [settled, setSettled] = useState("");
  const searching = query !== settled;

  // 실제 조회 대신 0.8초 뒤에 "끝났다"고 표시한다
  useEffect(() => {
    const timer = setTimeout(() => setSettled(query), 800);
    return () => clearTimeout(timer);
  }, [query]);

  return (
    <InputBase
      aria-label="책 검색"
      placeholder="입력하면 0.8초간 조회 중으로 표시돼요"
      value={query}
      onChange={(e) => setQuery(e.target.value)}
      aria-busy={searching}
      leftSlot={<SearchIcon className="size-4" aria-hidden="true" />}
      rightSlot={
        searching && (
          <LoaderCircleIcon
            className="size-4 animate-spin motion-reduce:animate-none"
            role="img"
            aria-label="조회 중"
          />
        )
      }
    />
  );
}

function PasswordToggleExample() {
  const [visible, setVisible] = useState(false);

  return (
    <InputBase
      aria-label="비밀번호"
      type={visible ? "text" : "password"}
      defaultValue="book-habit"
      leftSlot={<LockIcon className="size-4" aria-hidden="true" />}
      rightSlot={
        <InputIconButton
          icon={visible ? EyeIcon : EyeOffIcon}
          label={visible ? "비밀번호 숨기기" : "비밀번호 표시"}
          onClick={() => setVisible((prev) => !prev)}
        />
      }
    />
  );
}

function UnitSuffixExample() {
  const [page, setPage] = useState("128");

  return (
    <InputBase
      aria-label="읽은 쪽수"
      inputMode="numeric"
      className="w-40"
      inputClassName="text-right tabular-nums"
      value={page}
      onChange={(e) => setPage(e.target.value.replace(/\D/g, ""))}
      rightSlot={<span className="text-sm">/ 320쪽</span>}
    />
  );
}

const TITLE_MAX = 30;

function CounterExample() {
  const [title, setTitle] = useState("데미안을 다시 읽고");

  return (
    <InputBase
      aria-label="서평 제목"
      maxLength={TITLE_MAX}
      value={title}
      onChange={(e) => setTitle(e.target.value)}
      rightSlot={
        <span className="tabular-nums text-xs" aria-live="polite">
          {title.length}/{TITLE_MAX}
        </span>
      }
    />
  );
}

function TagAddExample() {
  const [draft, setDraft] = useState("");
  const [tags, setTags] = useState(["고전", "성장소설"]);

  const addTag = () => {
    const tag = draft.trim();
    if (!tag || tags.includes(tag)) return;

    setTags([...tags, tag]);
    setDraft("");
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    addTag();
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      <InputBase
        aria-label="태그 추가"
        placeholder="태그를 입력하고 Enter"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        rightSlot={
          <InputIconButton
            type="submit"
            icon={PlusIcon}
            label="태그 추가"
            disabled={!draft.trim()}
          />
        }
      />
      <p className="text-sm leading-normal text-muted-foreground">
        태그: {tags.join(", ")}
      </p>
    </form>
  );
}

function FormattedFieldExample() {
  const id = useId();
  const errorId = `${id}-error`;
  const [value, setValue] = useState("");
  const [touched, setTouched] = useState(false);

  const complete = value.length === 10;
  const error =
    touched && value && !complete ? "날짜를 끝까지 입력해주세요." : undefined;

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>다 읽은 날</Label>
      <InputBase
        id={id}
        placeholder="YYYY-MM-DD"
        format={formatDateDigits}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onBlur={() => setTouched(true)}
        aria-invalid={!!error}
        aria-describedby={error ? errorId : undefined}
      />
      {error && <FieldError id={errorId}>{error}</FieldError>}
    </div>
  );
}

function MiniDatepickerExample() {
  const [text, setText] = useState("2026-08-15");

  const parsed = parse(text, "yyyy-MM-dd", new Date());
  const selected = text.length === 10 && isValid(parsed) ? parsed : undefined;

  return (
    <InputBase
      aria-label="날짜"
      placeholder="YYYY-MM-DD"
      format={formatDateDigits}
      value={text}
      onChange={(e) => setText(e.target.value)}
      leftSlot={
        <Popover>
          <PopoverTrigger
            render={<InputIconButton icon={CalendarIcon} label="달력 열기" />}
          />
          <PopoverContent align="start" className="w-auto p-2">
            <Calendar
              mode="single"
              selected={selected}
              defaultMonth={selected ?? new Date(2026, 7, 1)}
              onSelect={(day) => setText(day ? format(day, "yyyy-MM-dd") : "")}
            />
          </PopoverContent>
        </Popover>
      }
      rightSlot={
        text && (
          <InputIconButton
            icon={XIcon}
            label="날짜 지우기"
            onClick={() => setText("")}
          />
        )
      }
    />
  );
}

/* -------------------------------------------------------------------------- */
/* FormInput으로 조합                                                          */
/* -------------------------------------------------------------------------- */

function BlurValidationExample() {
  const [email, setEmail] = useState("");
  const [touched, setTouched] = useState(false);

  const error =
    touched && !/^\S+@\S+\.\S+$/.test(email)
      ? "이메일 형식이 올바르지 않습니다."
      : undefined;

  return (
    <FormInput
      id="recipe-blur-email"
      label="이메일"
      type="email"
      placeholder="book@example.com"
      value={email}
      onChange={(e) => setEmail(e.target.value)}
      onBlur={() => setTouched(true)}
      error={error}
    />
  );
}

function TwoColumnExample() {
  return (
    <div className="grid grid-cols-2 items-start gap-4">
      <FormInput id="recipe-author" label="저자" defaultValue="헤르만 헤세" />
      <FormInput
        id="recipe-translator"
        label="옮긴이"
        error="옮긴이를 입력해주세요."
      />
    </div>
  );
}

function ClearableFormInputExample() {
  const [query, setQuery] = useState("데미안");

  // onIconClick과 iconLabel은 짝이라, 버튼이 있을 때와 없을 때를 나눠 그린다
  return query ? (
    <FormInput
      id="recipe-clearable"
      label="검색어"
      value={query}
      onChange={(e) => setQuery(e.target.value)}
      icon={XIcon}
      iconPosition="right"
      onIconClick={() => setQuery("")}
      iconLabel="검색어 지우기"
    />
  ) : (
    <FormInput
      id="recipe-clearable"
      label="검색어"
      value={query}
      onChange={(e) => setQuery(e.target.value)}
      icon={SearchIcon}
      iconPosition="right"
    />
  );
}

function DisabledGroupExample() {
  const [locked, setLocked] = useState(true);

  return (
    <div className="flex flex-col gap-4">
      <FormInput
        id="recipe-locked-title"
        label="제목"
        defaultValue="데미안"
        disabled={locked}
      />
      <FormInput
        id="recipe-locked-isbn"
        label="ISBN"
        defaultValue="9788937460449"
        disabled={locked}
      />
      <Button
        variant="secondary"
        size="sm"
        className="self-start"
        onClick={() => setLocked((prev) => !prev)}
      >
        {locked ? "수정하기" : "잠그기"}
      </Button>
    </div>
  );
}

export const RECIPE_PAGES: RecipePage[] = [
  {
    id: "recipes-input",
    group: "조합 예시",
    name: "Input으로",
    summary:
      "가장 아래 층. 라벨·에러·옆 버튼을 직접 배치해야 할 때 씁니다. 연결(id, aria-*)도 직접 합니다.",
    recipes: [
      {
        title: "라벨과 에러를 직접 연결",
        uses: "Label + Input + FieldError",
        description:
          "FormInput이 안에서 하는 일을 손으로 풀어 쓴 모습입니다. 11자 이상 입력하면 에러가 뜹니다.",
        Example: ManualFieldExample,
        code: `const id = useId();
const errorId = id + "-error";

<Label htmlFor={id}>닉네임</Label>
<Input
  id={id}
  value={value}
  onChange={(e) => setValue(e.target.value)}
  aria-invalid={!!error}
  aria-describedby={error ? errorId : undefined}
/>
{error && <FieldError id={errorId}>{error}</FieldError>}`,
      },
      {
        title: "입력 옆에 버튼",
        uses: "Label + Input + Button + FieldError",
        description:
          "버튼이 입력과 같은 줄에 있어야 하면 FormInput을 쓸 수 없습니다. FormInput은 에러 문구까지 한 덩어리라, 옆에 버튼을 두면 에러가 뜰 때 정렬이 어긋납니다. 라벨 → [입력, 버튼] → 에러 순으로 직접 쌓습니다.",
        Example: InputWithButtonExample,
        code: `<Label htmlFor={id}>이메일</Label>
<div className="flex gap-2">
  <Input id={id} type="email" aria-invalid={!!error} aria-describedby={...} />
  <Button variant="secondary" onClick={check}>중복 확인</Button>
</div>
{error && <FieldError id={errorId}>{error}</FieldError>}`,
      },
      {
        title: "범위 입력",
        uses: "fieldset + Input × 2",
        description:
          "두 입력이 한 가지 값을 이룰 때는 fieldset과 legend로 묶고, 각 입력에는 aria-label을 줍니다.",
        Example: RangeExample,
        code: `<fieldset>
  <legend>읽은 범위</legend>
  <div className="flex items-center gap-2">
    <Input aria-label="시작 쪽" inputMode="numeric" value={from} onChange={...} />
    <span aria-hidden="true">~</span>
    <Input aria-label="끝 쪽" inputMode="numeric" value={to} onChange={...} />
  </div>
</fieldset>`,
      },
      {
        title: "가로 라벨",
        uses: "Label + Input (grid)",
        description:
          "라벨을 왼쪽에 두는 배치. FormInput은 라벨이 항상 위에 있으므로 이 경우도 직접 조합합니다.",
        Example: HorizontalLabelExample,
        code: `<div className="grid grid-cols-[5rem_1fr] items-center gap-4">
  <Label htmlFor={id}>출판사</Label>
  <Input id={id} defaultValue="민음사" />
</div>`,
      },
    ],
  },
  {
    id: "recipes-input-base",
    group: "조합 예시",
    name: "InputBase로",
    summary:
      "입력 안쪽 좌우에 무언가를 넣거나, 숫자 포맷이 필요할 때 씁니다. 슬롯에는 아이콘·버튼·글자·팝오버 트리거 무엇이든 들어갑니다.",
    recipes: [
      {
        title: "검색창",
        uses: "InputBase + 장식 아이콘 + InputIconButton",
        description:
          "값이 있을 때만 지우기 버튼을 보이고, 누른 뒤 포커스를 입력칸으로 되돌립니다. 포커스 복귀는 호출부가 ref로 직접 합니다.",
        Example: SearchExample,
        code: `const inputRef = useRef<HTMLInputElement>(null);

<InputBase
  ref={inputRef}
  aria-label="책 검색"
  value={query}
  onChange={(e) => setQuery(e.target.value)}
  leftSlot={<SearchIcon className="size-4" aria-hidden="true" />}
  rightSlot={
    query && (
      <InputIconButton
        icon={XIcon}
        label="검색어 지우기"
        onClick={() => {
          setQuery("");
          inputRef.current?.focus();
        }}
      />
    )
  }
/>`,
      },
      {
        title: "조회 중 표시",
        uses: "InputBase + 스피너",
        description:
          "슬롯은 상태에 따라 바꿔 끼울 수 있습니다. 입력에는 aria-busy를, 스피너에는 이름을 줍니다.",
        Example: LoadingSearchExample,
        code: `<InputBase
  aria-label="책 검색"
  aria-busy={searching}
  leftSlot={<SearchIcon className="size-4" aria-hidden="true" />}
  rightSlot={
    searching && (
      <LoaderCircleIcon
        className="size-4 animate-spin motion-reduce:animate-none"
        role="img"
        aria-label="조회 중"
      />
    )
  }
/>`,
      },
      {
        title: "비밀번호 토글",
        uses: "InputBase + 장식 아이콘 + InputIconButton",
        description:
          "PasswordInput이 하는 일을 InputBase로 직접 쓴 모습입니다. 왼쪽 자물쇠와 오른쪽 토글을 함께 둘 수 있습니다.",
        Example: PasswordToggleExample,
        code: `<InputBase
  aria-label="비밀번호"
  type={visible ? "text" : "password"}
  leftSlot={<LockIcon className="size-4" aria-hidden="true" />}
  rightSlot={
    <InputIconButton
      icon={visible ? EyeIcon : EyeOffIcon}
      label={visible ? "비밀번호 숨기기" : "비밀번호 표시"}
      onClick={() => setVisible((prev) => !prev)}
    />
  }
/>`,
      },
      {
        title: "단위 접미사",
        uses: "InputBase + 글자 슬롯",
        description:
          "슬롯에 아이콘이 아닌 글자를 넣습니다. 숫자는 오른쪽 정렬 + tabular-nums로 단위에 붙여 읽히게 합니다.",
        Example: UnitSuffixExample,
        code: `<InputBase
  aria-label="읽은 쪽수"
  inputMode="numeric"
  className="w-40"
  inputClassName="text-right tabular-nums"
  value={page}
  onChange={(e) => setPage(e.target.value.replace(/\\D/g, ""))}
  rightSlot={<span className="text-sm">/ 320쪽</span>}
/>`,
      },
      {
        title: "글자 수 카운터",
        uses: "InputBase + 글자 슬롯",
        description:
          "남은 글자 수를 입력 안에 둡니다. 바뀔 때 스크린리더가 읽도록 aria-live를 겁니다.",
        Example: CounterExample,
        code: `<InputBase
  aria-label="서평 제목"
  maxLength={30}
  value={title}
  onChange={(e) => setTitle(e.target.value)}
  rightSlot={
    <span className="tabular-nums text-xs" aria-live="polite">
      {title.length}/30
    </span>
  }
/>`,
      },
      {
        title: "입력하고 추가",
        uses: "form + InputBase + InputIconButton(type=submit)",
        description:
          "버튼을 submit으로 두면 Enter와 버튼 클릭이 같은 경로를 탑니다. 비어 있으면 버튼을 비활성화합니다.",
        Example: TagAddExample,
        code: `<form onSubmit={handleSubmit}>
  <InputBase
    aria-label="태그 추가"
    value={draft}
    onChange={(e) => setDraft(e.target.value)}
    rightSlot={
      <InputIconButton
        type="submit"
        icon={PlusIcon}
        label="태그 추가"
        disabled={!draft.trim()}
      />
    }
  />
</form>`,
      },
      {
        title: "포매터 + 라벨 + 에러",
        uses: "Label + InputBase(format) + FieldError",
        description:
          "FormInput이 아직 format을 받지 않으므로, 포맷이 필요한 필드는 지금은 이렇게 직접 조합합니다. 쓰다 만 채로 떠나면 에러가 뜹니다.",
        Example: FormattedFieldExample,
        code: `<Label htmlFor={id}>다 읽은 날</Label>
<InputBase
  id={id}
  placeholder="YYYY-MM-DD"
  format={formatDateDigits}
  value={value}
  onChange={(e) => setValue(e.target.value)}   // 포맷된 값이 온다
  onBlur={() => setTouched(true)}
  aria-invalid={!!error}
  aria-describedby={error ? errorId : undefined}
/>
{error && <FieldError id={errorId}>{error}</FieldError>}`,
      },
      {
        title: "달력 + 포매터 + 지우기",
        uses: "InputBase(format) + Popover + Calendar + InputIconButton × 2",
        description:
          "InputDatepicker와 같은 구성을 슬롯으로 다시 만든 모습입니다. 타이핑과 달력이 같은 문자열 값을 공유합니다.",
        Example: MiniDatepickerExample,
        code: `<InputBase
  aria-label="날짜"
  format={formatDateDigits}
  value={text}
  onChange={(e) => setText(e.target.value)}
  leftSlot={
    <Popover>
      <PopoverTrigger
        render={<InputIconButton icon={CalendarIcon} label="달력 열기" />}
      />
      <PopoverContent align="start" className="w-auto p-2">
        <Calendar
          mode="single"
          selected={selected}
          onSelect={(day) => setText(day ? format(day, "yyyy-MM-dd") : "")}
        />
      </PopoverContent>
    </Popover>
  }
  rightSlot={
    text && (
      <InputIconButton icon={XIcon} label="날짜 지우기" onClick={() => setText("")} />
    )
  }
/>`,
      },
    ],
  },
  {
    id: "recipes-form-input",
    group: "조합 예시",
    name: "FormInput으로",
    summary:
      "라벨이 위, 에러가 아래인 표준 필드. 폼의 대부분은 이걸로 충분하고, 연결(id, aria-*)을 알아서 합니다.",
    recipes: [
      {
        title: "떠날 때 검증",
        uses: "FormInput + error",
        description:
          "error 문자열만 넘기면 에러 스타일, 문구, aria 연결이 한꺼번에 켜집니다. 입력칸을 벗어나면 검증합니다.",
        Example: BlurValidationExample,
        code: `<FormInput
  id="email"
  label="이메일"
  type="email"
  value={email}
  onChange={(e) => setEmail(e.target.value)}
  onBlur={() => setTouched(true)}
  error={error}
/>`,
      },
      {
        title: "두 칸 나란히",
        uses: "grid + FormInput × 2",
        description:
          "items-start로 위쪽을 맞춥니다. 한쪽에만 에러가 떠도 입력칸의 높이는 어긋나지 않습니다.",
        Example: TwoColumnExample,
        code: `<div className="grid grid-cols-2 items-start gap-4">
  <FormInput id="author" label="저자" defaultValue="헤르만 헤세" />
  <FormInput id="translator" label="옮긴이" error="옮긴이를 입력해주세요." />
</div>`,
      },
      {
        title: "아이콘으로 지우기",
        uses: "FormInput + icon + onIconClick",
        description:
          "지금의 FormInput은 아이콘이 한쪽에 하나뿐이고, onIconClick과 iconLabel이 짝이라 버튼이 있을 때와 없을 때를 나눠 그려야 합니다. 양쪽 아이콘이 필요하면 InputBase로 내려갑니다.",
        Example: ClearableFormInputExample,
        code: `query ? (
  <FormInput
    id="q" label="검색어" value={query} onChange={...}
    icon={XIcon}
    iconPosition="right"
    onIconClick={() => setQuery("")}
    iconLabel="검색어 지우기"
  />
) : (
  <FormInput
    id="q" label="검색어" value={query} onChange={...}
    icon={SearchIcon}
    iconPosition="right"
  />
)`,
      },
      {
        title: "묶어서 잠그기",
        uses: "FormInput × 2 + disabled",
        description:
          "여러 필드를 같은 상태로 잠급니다. 각 FormInput에 disabled를 넘깁니다.",
        Example: DisabledGroupExample,
        code: `<FormInput id="title" label="제목" defaultValue="데미안" disabled={locked} />
<FormInput id="isbn" label="ISBN" defaultValue="9788937460449" disabled={locked} />
<Button variant="secondary" size="sm" onClick={() => setLocked((prev) => !prev)}>
  {locked ? "수정하기" : "잠그기"}
</Button>`,
      },
    ],
  },
];
