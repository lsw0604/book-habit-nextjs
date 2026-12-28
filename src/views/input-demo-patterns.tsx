"use client";

import {
  CheckIcon,
  ChevronDownIcon,
  CircleAlertIcon,
  CopyIcon,
  EyeIcon,
  EyeOffIcon,
  LoaderCircleIcon,
  MinusIcon,
  PencilIcon,
  PlusIcon,
  SearchIcon,
  XIcon,
} from "lucide-react";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";

import { cn } from "@/shared/lib";
import {
  Button,
  FieldError,
  Input,
  InputBase,
  InputIconButton,
  Label,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  inputShellClassName,
} from "@/shared/ui";

import type { RecipePage } from "./demo-storybook";

/**
 * 입력 컴포넌트에서 흔히 쓰는 조합을 "무엇을 어디에 붙이느냐"로 나눈 패턴 모음.
 * 이 프로젝트의 화면에 맞춘 것이 아니라, 어떤 조합이 가능한지 훑어보는 용도다.
 *
 * - 기존 세 층(`Input` · `InputBase` · `FormInput`)으로 되는 것은 그대로 조합했다.
 * - 세 층으로 안 되는 것은 이 파일 안에 **독자 구현**으로 만들었다
 *   (`standalone: true`). 쓸모가 확인되면 그때 `shared/ui`로 올린다.
 */

/* ========================================================================== */
/* 1. 입력 안쪽 앞뒤에 넣기 (슬롯)                                             */
/* ========================================================================== */

function AffixExample() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <InputBase
        aria-label="가격"
        inputMode="numeric"
        defaultValue="12000"
        leftSlot={<span>₩</span>}
      />
      <InputBase
        aria-label="웹사이트"
        placeholder="example.com"
        leftSlot={<span className="text-sm">https://</span>}
      />
      <InputBase
        aria-label="이메일 아이디"
        defaultValue="book"
        rightSlot={<span className="text-sm">@example.com</span>}
      />
      <InputBase
        aria-label="무게"
        inputMode="decimal"
        inputClassName="text-right font-mono"
        defaultValue="1.2"
        rightSlot={<span className="text-sm">kg</span>}
      />
    </div>
  );
}

function ShortcutHintExample() {
  return (
    <InputBase
      aria-label="검색"
      placeholder="검색"
      leftSlot={<SearchIcon className="size-4" aria-hidden="true" />}
      rightSlot={
        <kbd className="rounded-[4px] border border-border px-1.5 font-mono text-xs leading-[1.4] font-medium">
          ⌘K
        </kbd>
      }
    />
  );
}

function StatusSlotExample() {
  return (
    <div className="flex flex-col gap-4">
      <InputBase
        aria-label="조회 중인 입력"
        aria-busy
        defaultValue="book-habit"
        rightSlot={
          <LoaderCircleIcon
            className="size-4 animate-spin motion-reduce:animate-none"
            role="img"
            aria-label="확인 중"
          />
        }
      />
      <InputBase
        aria-label="확인된 입력"
        defaultValue="book-habit"
        rightSlot={
          <CheckIcon
            className="size-4 text-primary"
            role="img"
            aria-label="사용할 수 있어요"
          />
        }
      />
      <InputBase
        aria-label="오류가 있는 입력"
        aria-invalid
        defaultValue="admin"
        rightSlot={
          <CircleAlertIcon
            className="size-4 text-destructive"
            role="img"
            aria-label="사용할 수 없어요"
          />
        }
      />
    </div>
  );
}

function StepperExample() {
  const [count, setCount] = useState(1);

  return (
    <InputBase
      aria-label="권수"
      inputMode="numeric"
      className="w-40"
      inputClassName="text-center font-mono"
      value={count}
      onChange={(e) => setCount(Number(e.target.value.replace(/\D/g, "")))}
      leftSlot={
        <InputIconButton
          icon={MinusIcon}
          label="한 권 줄이기"
          disabled={count <= 0}
          onClick={() => setCount((prev) => Math.max(0, prev - 1))}
        />
      }
      rightSlot={
        <InputIconButton
          icon={PlusIcon}
          label="한 권 늘리기"
          onClick={() => setCount((prev) => prev + 1)}
        />
      }
    />
  );
}

/** 슬롯에 넣는 "값 ▾" 버튼 + 선택 목록. 아이콘이 아닌 글자 버튼이라 따로 만든다 */
function SlotMenu({
  label,
  value,
  options,
  onChange,
  align,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
  align: "start" | "end";
}) {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        aria-label={`${label}: ${value}`}
        className={cn(
          "-my-1.5 flex h-9 items-center gap-1 rounded-lg px-2 text-sm text-foreground outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring",
          "in-data-[slot=input-base-left]:-ml-2 in-data-[slot=input-base-right]:-mr-2",
        )}
      >
        {value}
        <ChevronDownIcon className="size-3.5" aria-hidden="true" />
      </PopoverTrigger>
      <PopoverContent align={align} className="w-auto p-1">
        <ul>
          {options.map((option) => (
            <li key={option}>
              <button
                type="button"
                className={cn(
                  "flex min-h-11 w-full items-center rounded-lg px-3 text-left text-base outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring dark:hover:bg-input/30",
                  option === value && "font-medium text-title",
                )}
                onClick={() => {
                  onChange(option);
                  setOpen(false);
                }}
              >
                {option}
              </button>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}

function SlotMenuExample() {
  const [unit, setUnit] = useState("kg");
  const [code, setCode] = useState("+82");

  return (
    <div className="flex flex-col gap-4">
      <InputBase
        aria-label="무게"
        inputMode="decimal"
        defaultValue="1.2"
        rightSlot={
          <SlotMenu
            label="단위"
            value={unit}
            options={["g", "kg", "lb"]}
            onChange={setUnit}
            align="end"
          />
        }
      />
      <InputBase
        aria-label="전화번호"
        inputMode="numeric"
        placeholder="10-1234-5678"
        leftSlot={
          <SlotMenu
            label="국가번호"
            value={code}
            options={["+82", "+1", "+81", "+44"]}
            onChange={setCode}
            align="start"
          />
        }
      />
    </div>
  );
}

/* ========================================================================== */
/* 2. 입력 바깥에 나란히 붙이기 (그룹)                                         */
/* ========================================================================== */

function CouponExample() {
  const [code, setCode] = useState("");
  const [applied, setApplied] = useState<string | null>(null);

  return (
    <form
      className="flex flex-col gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        setApplied(code.trim() || null);
      }}
    >
      <div className="flex gap-2">
        <Input
          aria-label="쿠폰 코드"
          placeholder="쿠폰 코드"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
        />
        <Button type="submit" disabled={!code.trim()}>
          적용
        </Button>
      </div>
      <p className="text-sm leading-normal text-muted-foreground" role="status">
        {applied ? `${applied} 쿠폰을 적용했어요.` : "적용된 쿠폰이 없어요."}
      </p>
    </form>
  );
}

const CURRENCIES = [
  { label: "KRW", value: "KRW" },
  { label: "USD", value: "USD" },
  { label: "JPY", value: "JPY" },
];

const COUNTRY_CODES = [
  { label: "+82", value: "+82" },
  { label: "+1", value: "+1" },
  { label: "+81", value: "+81" },
];

function SelectAndInputExample() {
  const [code, setCode] = useState("+82");
  const [currency, setCurrency] = useState("KRW");

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-2">
        <Select
          value={code}
          onValueChange={(value) => value && setCode(value)}
          items={COUNTRY_CODES}
        >
          <SelectTrigger aria-label="국가번호" className="w-24 shrink-0">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {COUNTRY_CODES.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Input
          aria-label="전화번호"
          inputMode="numeric"
          placeholder="10-1234-5678"
        />
      </div>
      <div className="flex gap-2">
        <Input
          aria-label="금액"
          inputMode="numeric"
          className="text-right font-mono"
          defaultValue="12000"
        />
        <Select
          value={currency}
          onValueChange={(value) => value && setCurrency(value)}
          items={CURRENCIES}
        >
          <SelectTrigger aria-label="통화" className="w-24 shrink-0">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {CURRENCIES.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

const OTP_LENGTH = 6;

function OtpExample() {
  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);

  const focusAt = (index: number) =>
    inputsRef.current[Math.max(0, Math.min(OTP_LENGTH - 1, index))]?.focus();

  /** start 칸부터 숫자를 차례로 채운다 (한 글자 입력과 붙여넣기를 같이 처리) */
  const fillFrom = (start: number, text: string) => {
    const incoming = text.replace(/\D/g, "").slice(0, OTP_LENGTH - start);
    if (!incoming) return;

    setDigits((prev) => {
      const next = [...prev];
      [...incoming].forEach((digit, offset) => {
        next[start + offset] = digit;
      });
      return next;
    });
    focusAt(start + incoming.length);
  };

  const handleChange = (index: number, e: ChangeEvent<HTMLInputElement>) => {
    // 포커스할 때 칸 전체를 선택해 두므로, 여기 오는 값은 "방금 들어온 글자들"이다.
    // 한 글자씩 치는 경우와, 문자 인증번호 자동 입력처럼 여러 글자가 한 번에
    // 들어오는 경우를 같은 경로로 처리한다.
    fillFrom(index, e.target.value);
  };

  const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowLeft") focusAt(index - 1);
    if (e.key === "ArrowRight") focusAt(index + 1);
    if (e.key !== "Backspace") return;

    e.preventDefault();
    // 값이 있으면 그 칸을 비우고, 이미 비어 있으면 앞 칸을 비우며 물러난다
    const target = digits[index] ? index : index - 1;
    if (target < 0) return;

    setDigits((prev) => prev.map((d, i) => (i === target ? "" : d)));
    focusAt(target);
  };

  const handlePaste = (index: number, e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    fillFrom(index, e.clipboardData.getData("text"));
  };

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-sm leading-none font-medium">
        인증번호 6자리
      </legend>
      <div className="flex gap-2">
        {digits.map((digit, index) => (
          <Input
            key={index}
            ref={(element) => {
              inputsRef.current[index] = element;
            }}
            aria-label={`${index + 1}번째 숫자`}
            inputMode="numeric"
            autoComplete={index === 0 ? "one-time-code" : "off"}
            className="w-11 px-0 text-center font-mono"
            value={digit}
            onFocus={(e) => e.target.select()}
            onChange={(e) => handleChange(index, e)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            onPaste={(e) => handlePaste(index, e)}
          />
        ))}
      </div>
      <p className="font-mono text-xs leading-[1.4] text-muted-foreground">
        값: {JSON.stringify(digits.join(""))}
      </p>
    </fieldset>
  );
}

/**
 * [독자 구현] 자식들의 테두리를 하나로 이어 붙이는 그룹.
 *
 * `Input`·`Button`·`InputBase`는 각자 테두리와 둥근 모서리를 갖고 있어서 그냥
 * 나란히 두면 사이가 뜬다. 이 그룹은 안쪽 모서리를 직각으로 만들고, 이웃한
 * 테두리를 1px 겹쳐 한 줄로 보이게 한다. 포커스된 자식은 위로 올려 링이 가려지지 않게 한다.
 */
function JoinedGroup({ children }: { children: ReactNode }) {
  return (
    <div
      role="group"
      className={cn(
        "flex",
        "[&>*]:relative [&>*]:rounded-none",
        "[&>*:first-child]:rounded-l-lg [&>*:last-child]:rounded-r-lg",
        "[&>*:not(:first-child)]:-ml-px",
        "[&>*:focus-visible]:z-10 [&>*:focus-within]:z-10",
      )}
    >
      {children}
    </div>
  );
}

/** [독자 구현] 이어 붙인 그룹 안의 글자 칸 (https://, .com 등) */
function JoinedAddon({ children }: { children: ReactNode }) {
  return (
    <span
      // 다크에서 muted-foreground는 bg-muted 위 3.43:1이라 foreground/60으로 올린다
      className="flex shrink-0 items-center border border-input bg-muted px-3 text-sm text-muted-foreground dark:text-foreground/60"
    >
      {children}
    </span>
  );
}

function JoinedExample() {
  return (
    <div className="flex flex-col gap-4">
      <JoinedGroup>
        <JoinedAddon>https://</JoinedAddon>
        <Input aria-label="도메인" placeholder="example" />
        <JoinedAddon>.com</JoinedAddon>
      </JoinedGroup>
      <JoinedGroup>
        <Input
          aria-label="이메일"
          type="email"
          placeholder="book@example.com"
        />
        <Button className="shrink-0">구독</Button>
      </JoinedGroup>
      <JoinedGroup>
        <Input
          aria-label="최소 쪽수"
          inputMode="numeric"
          placeholder="최소"
          className="text-center font-mono"
        />
        <JoinedAddon>~</JoinedAddon>
        <Input
          aria-label="최대 쪽수"
          inputMode="numeric"
          placeholder="최대"
          className="text-center font-mono"
        />
      </JoinedGroup>
    </div>
  );
}

/* ========================================================================== */
/* 3. 입력 위아래에 붙이기 (필드)                                              */
/* ========================================================================== */

interface FieldA11y {
  id: string;
  "aria-describedby": string | undefined;
  "aria-invalid": true | undefined;
  "aria-required": true | undefined;
}

/**
 * [독자 구현] 라벨 · 필수 표시 · 라벨 옆 액션 · 안내 · 에러 · 성공 · 카운터를 묶는 필드 껍데기.
 *
 * `FormInput`은 라벨과 에러만 가진다. 이 껍데기는 나머지 자리를 더하고,
 * 자식에게 연결용 속성(`id`, `aria-describedby` …)을 넘겨준다. 그래서 안에 넣는
 * 컨트롤이 `Input`이든 `InputBase`든 직접 만든 것이든 상관없다.
 *
 * 아래 줄은 에러 > 성공 > 안내 순으로 **하나만** 보인다. 보이는 것만
 * `aria-describedby`에 실린다.
 */
function FieldShell({
  label,
  required,
  optional,
  labelAction,
  hint,
  error,
  success,
  counter,
  children,
}: {
  label: string;
  required?: boolean;
  optional?: boolean;
  /** 라벨 줄 오른쪽 끝에 놓이는 것 (링크 등) */
  labelAction?: ReactNode;
  hint?: string;
  error?: string;
  success?: string;
  /** 예: "12/30" */
  counter?: string;
  children: (a11y: FieldA11y) => ReactNode;
}) {
  const id = useId();
  const messageId = `${id}-message`;
  const counterId = `${id}-counter`;

  const message = error ?? success ?? hint;
  const describedBy =
    [message && messageId, counter && counterId].filter(Boolean).join(" ") ||
    undefined;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor={id}>
          {label}
          {required && (
            <span className="font-normal text-muted-foreground">(필수)</span>
          )}
          {optional && (
            <span className="font-normal text-muted-foreground">(선택)</span>
          )}
        </Label>
        {labelAction}
      </div>

      {children({
        id,
        "aria-describedby": describedBy,
        "aria-invalid": error ? true : undefined,
        "aria-required": required ? true : undefined,
      })}

      {(message || counter) && (
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            {error ? (
              <FieldError id={messageId}>{error}</FieldError>
            ) : success ? (
              <p
                id={messageId}
                role="status"
                className="flex items-center gap-1 text-sm leading-normal text-primary"
              >
                <CheckIcon className="size-4 shrink-0" aria-hidden="true" />
                {success}
              </p>
            ) : hint ? (
              <p
                id={messageId}
                className="text-sm leading-normal text-muted-foreground"
              >
                {hint}
              </p>
            ) : null}
          </div>
          {counter && (
            <p
              id={counterId}
              className="shrink-0 font-mono text-xs leading-[1.4] text-muted-foreground"
            >
              {counter}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function HintAndErrorExample() {
  const [value, setValue] = useState("");
  const error =
    value && !/^[a-z0-9-]+$/.test(value)
      ? "영문 소문자, 숫자, 하이픈만 쓸 수 있어요."
      : undefined;

  return (
    <FieldShell
      label="서재 주소"
      hint="영문 소문자, 숫자, 하이픈으로 3자 이상."
      error={error}
    >
      {(a11y) => (
        <Input
          {...a11y}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="my-library"
        />
      )}
    </FieldShell>
  );
}

function RequiredOptionalExample() {
  return (
    <div className="flex flex-col gap-4">
      <FieldShell label="제목" required>
        {(a11y) => <Input {...a11y} defaultValue="데미안" />}
      </FieldShell>
      <FieldShell label="부제" optional>
        {(a11y) => <Input {...a11y} />}
      </FieldShell>
    </div>
  );
}

function LabelActionExample() {
  return (
    <FieldShell
      label="비밀번호"
      labelAction={
        <a
          href="#"
          onClick={(e) => e.preventDefault()}
          className="text-sm leading-none text-primary underline-offset-4 hover:underline"
        >
          비밀번호를 잊으셨나요?
        </a>
      }
    >
      {(a11y) => <Input {...a11y} type="password" defaultValue="book-habit" />}
    </FieldShell>
  );
}

const BIO_MAX = 40;

function CounterBelowExample() {
  const [bio, setBio] = useState("고전을 천천히 읽습니다.");

  return (
    <FieldShell
      label="한 줄 소개"
      hint="프로필에 보여요."
      counter={`${bio.length}/${BIO_MAX}`}
    >
      {(a11y) => (
        <Input
          {...a11y}
          maxLength={BIO_MAX}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
        />
      )}
    </FieldShell>
  );
}

const STRENGTH_LABELS = ["", "약함", "보통", "좋음", "강함"];

/** 길이 · 대소문자 · 숫자 · 특수문자를 하나씩 세는 단순한 점수 (0~4) */
const scorePassword = (password: string) =>
  [
    password.length >= 8,
    /[a-z]/.test(password) && /[A-Z]/.test(password),
    /\d/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length;

function StrengthExample() {
  const [password, setPassword] = useState("book1234");
  const [visible, setVisible] = useState(false);
  const score = password ? scorePassword(password) : 0;

  return (
    <FieldShell
      label="새 비밀번호"
      hint={
        score > 0
          ? `강도: ${STRENGTH_LABELS[score]}`
          : "8자 이상, 대소문자·숫자·특수문자를 섞어 주세요."
      }
    >
      {(a11y) => (
        <>
          <InputBase
            {...a11y}
            type={visible ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            rightSlot={
              <InputIconButton
                icon={visible ? EyeIcon : EyeOffIcon}
                label={visible ? "비밀번호 숨기기" : "비밀번호 표시"}
                onClick={() => setVisible((prev) => !prev)}
              />
            }
          />
          {/* 색만으로 전하지 않도록 강도 글자를 안내 줄에 함께 싣는다 */}
          <div className="flex gap-1" aria-hidden="true">
            {[1, 2, 3, 4].map((step) => (
              <span
                key={step}
                className={cn(
                  "h-1 flex-1 rounded-full transition-colors",
                  step <= score ? "bg-primary" : "bg-muted",
                )}
              />
            ))}
          </div>
        </>
      )}
    </FieldShell>
  );
}

/**
 * [독자 구현] 플로팅 라벨.
 *
 * 비어 있을 때는 라벨이 placeholder 자리에 있다가, 포커스하거나 값이 생기면
 * 위로 올라간다. `placeholder=" "`(공백 한 칸)과 `:placeholder-shown`으로
 * "비어 있음"을 CSS만으로 판단한다. 높이는 다른 입력과 같은 46px로 맞췄다.
 */
function FloatingLabelExample() {
  const id = useId();

  return (
    <div className="relative">
      <Input id={id} placeholder=" " className="peer pt-4.5 pb-0.5" />
      <label
        htmlFor={id}
        className={cn(
          "pointer-events-none absolute left-3 text-muted-foreground transition-all duration-150 motion-reduce:transition-none",
          "top-1 text-xs leading-[1.4]",
          "peer-placeholder-shown:top-3 peer-placeholder-shown:text-base peer-placeholder-shown:leading-[1.4]",
          "peer-focus:top-1 peer-focus:text-xs",
        )}
      >
        도서명
      </label>
    </div>
  );
}

/* ========================================================================== */
/* 4. 치는 동안 모양 잡기 (포맷)                                               */
/* ========================================================================== */

/**
 * 자릿수 묶음과 구분자로 숫자 포매터를 만든다.
 * 넘치는 숫자는 잘라내고, 구분자는 뒤에 숫자가 있을 때만 넣는다.
 */
const groupDigits = (sizes: number[], separator: string) => {
  const max = sizes.reduce((sum, size) => sum + size, 0);

  return (digits: string) => {
    const trimmed = digits.slice(0, max);
    const parts: string[] = [];
    let index = 0;

    for (const size of sizes) {
      if (index >= trimmed.length) break;
      parts.push(trimmed.slice(index, index + size));
      index += size;
    }
    return parts.join(separator);
  };
};

const FORMATTERS = [
  {
    label: "전화번호",
    placeholder: "010-1234-5678",
    format: groupDigits([3, 4, 4], "-"),
  },
  {
    label: "카드번호",
    placeholder: "1234 5678 9012 3456",
    format: groupDigits([4, 4, 4, 4], " "),
  },
  { label: "유효기간", placeholder: "MM/YY", format: groupDigits([2, 2], "/") },
  {
    label: "사업자번호",
    placeholder: "123-45-67890",
    format: groupDigits([3, 2, 5], "-"),
  },
  { label: "시간", placeholder: "09:30", format: groupDigits([2, 2], ":") },
  {
    label: "인증번호",
    placeholder: "123 456",
    format: groupDigits([3, 3], " "),
  },
];

function FormatterGridExample() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {FORMATTERS.map(({ label, placeholder, format }) => (
        <div key={label} className="flex flex-col gap-2">
          <p className="text-xs leading-[1.4] font-medium text-muted-foreground">
            {label}
          </p>
          <InputBase
            aria-label={label}
            placeholder={placeholder}
            format={format}
            inputClassName="font-mono"
          />
        </div>
      ))}
    </div>
  );
}

/** 정수 금액: 천 단위 콤마. 앞자리 0은 숫자로 바꾸며 사라진다 */
const formatInteger = (digits: string) =>
  digits ? Number(digits.slice(0, 12)).toLocaleString("ko-KR") : "";

function IntegerAmountExample() {
  const [amount, setAmount] = useState("1,234,567");

  return (
    <div className="flex flex-col gap-2">
      <InputBase
        aria-label="금액"
        format={formatInteger}
        inputClassName="text-right font-mono"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        leftSlot={<span>₩</span>}
      />
      <p className="font-mono text-xs leading-[1.4] text-muted-foreground">
        값: {JSON.stringify(amount)} → 숫자{" "}
        {Number(amount.replace(/,/g, "")) || 0}
      </p>
    </div>
  );
}

const DECIMAL_PLACES = 2;

/** 숫자와 소수점만 남긴다. 소수점은 첫 번째 것만, 소수 자리는 DECIMAL_PLACES까지 */
const cleanDecimal = (text: string) => {
  const [integer = "", ...rest] = text.replace(/[^0-9.]/g, "").split(".");
  if (rest.length === 0) return integer;

  return `${integer}.${rest.join("").slice(0, DECIMAL_PLACES)}`;
};

const groupThousands = (integer: string) =>
  integer.replace(/\B(?=(\d{3})+(?!\d))/g, ",");

const formatDecimal = (clean: string) => {
  const [integer, fraction] = clean.split(".");
  const grouped = groupThousands(integer);

  return fraction === undefined ? grouped : `${grouped}.${fraction}`;
};

/** 포맷된 문자열에서 "의미 있는 글자(숫자·소수점)" count개를 지난 바로 뒤의 위치 */
const caretAfterSignificant = (formatted: string, count: number) => {
  if (count <= 0) return 0;

  let seen = 0;
  for (let i = 0; i < formatted.length; i += 1) {
    if (formatted[i] !== ",") {
      seen += 1;
      if (seen === count) return i + 1;
    }
  }
  return formatted.length;
};

/**
 * [독자 구현] 소수점이 있는 금액 입력.
 *
 * `InputBase`의 `format`은 숫자 전용이라 `.`이 걸러진다. 그래서 `format`을 쓰지
 * 않고, 같은 원리(커서 앞의 의미 있는 글자 수를 세어 포맷 후 되돌린다)를
 * "숫자 + 소수점" 기준으로 직접 구현했다. 껍데기와 슬롯은 `InputBase`를 그대로 쓴다.
 */
function DecimalAmountExample() {
  const [amount, setAmount] = useState("1,234.5");

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const caret = input.selectionStart ?? input.value.length;

    const significantBeforeCaret = cleanDecimal(
      input.value.slice(0, caret),
    ).length;
    const formatted = formatDecimal(cleanDecimal(input.value));
    const position = caretAfterSignificant(formatted, significantBeforeCaret);

    input.value = formatted;
    input.setSelectionRange(position, position);
    setAmount(formatted);
  };

  return (
    <div className="flex flex-col gap-2">
      <InputBase
        aria-label="달러 금액"
        inputMode="decimal"
        inputClassName="text-right font-mono"
        value={amount}
        onChange={handleChange}
        leftSlot={<span>$</span>}
      />
      <p className="font-mono text-xs leading-[1.4] text-muted-foreground">
        값: {JSON.stringify(amount)} → 숫자{" "}
        {Number(amount.replace(/,/g, "")) || 0}
      </p>
    </div>
  );
}

/* ========================================================================== */
/* 5. 입력 아래로 펼쳐지는 것과 묶기                                           */
/* ========================================================================== */

/**
 * [독자 구현] 입력 아래에 후보 목록을 띄우는 콤보박스.
 *
 * 포커스는 계속 입력칸에 두고(`aria-activedescendant`), 위아래 화살표로 후보를
 * 옮기고 Enter로 고른다. Popover를 쓰지 않은 이유: Popover는 열릴 때 포커스를
 * 안으로 가져가서 타이핑이 끊긴다.
 */
function Suggest({
  label,
  placeholder,
  options,
  showWhenEmpty = false,
  listLabel,
}: {
  label: string;
  placeholder: string;
  options: string[];
  /** 아무것도 안 쳤을 때도 목록을 보일지 (최근 검색어) */
  showWhenEmpty?: boolean;
  listLabel: string;
}) {
  const listId = useId();
  const [value, setValue] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const keyword = value.trim();
  const matches = keyword
    ? options.filter((option) => option.includes(keyword) && option !== value)
    : showWhenEmpty
      ? options
      : [];
  const visible = open && matches.length > 0;

  const pick = (option: string) => {
    setValue(option);
    setOpen(false);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    // 한글 조합을 확정하는 Enter는 선택으로 치지 않는다
    if (e.nativeEvent.isComposing) return;

    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!visible) return setOpen(true);

      const step = e.key === "ArrowDown" ? 1 : -1;
      setActiveIndex((prev) => (prev + step + matches.length) % matches.length);
    }
    if (e.key === "Enter" && visible) {
      e.preventDefault();
      pick(matches[activeIndex]);
    }
    if (e.key === "Escape") setOpen(false);
  };

  return (
    <div
      className="relative"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <InputBase
        role="combobox"
        aria-label={label}
        aria-expanded={visible}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={visible ? `${listId}-${activeIndex}` : undefined}
        autoComplete="off"
        placeholder={placeholder}
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          setOpen(true);
          setActiveIndex(0);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={handleKeyDown}
        leftSlot={<SearchIcon className="size-4" aria-hidden="true" />}
      />
      {visible && (
        <ul
          id={listId}
          role="listbox"
          aria-label={listLabel}
          className="absolute inset-x-0 top-full z-20 mt-2 rounded-lg border border-border bg-background p-1 shadow-elevation-2 dark:bg-card"
        >
          {matches.map((option, index) => (
            <li
              key={option}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === activeIndex}
              className={cn(
                "flex min-h-11 cursor-pointer items-center rounded-lg px-3 text-base",
                // 다크에서는 --accent와 목록 지면(--card)이 같은 색이라 활성 항목이 안 보인다.
                // 입력 배경과 같은 톤(input/30)을 얹어 구분한다
                index === activeIndex && "bg-accent dark:bg-input/30",
              )}
              // mousedown에서 막아야 입력칸이 포커스를 잃지 않는다
              onMouseDown={(e) => {
                e.preventDefault();
                pick(option);
              }}
              onMouseEnter={() => setActiveIndex(index)}
            >
              {option}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const BOOK_TITLES = [
  "데미안",
  "데미안: 해설판",
  "수레바퀴 아래서",
  "싯다르타",
  "유리알 유희",
  "황야의 이리",
];

function AutocompleteExample() {
  return (
    <Suggest
      label="책 제목"
      placeholder="'데'나 '유'를 쳐 보세요"
      options={BOOK_TITLES}
      listLabel="책 제목 후보"
    />
  );
}

function RecentSearchExample() {
  return (
    <Suggest
      label="검색"
      placeholder="포커스하면 최근 검색어가 떠요"
      options={["헤르만 헤세", "성장소설", "민음사 세계문학"]}
      showWhenEmpty
      listLabel="최근 검색어"
    />
  );
}

/**
 * [독자 구현] 고른 값이 입력 안에 칩으로 쌓이는 태그 입력.
 *
 * `InputBase`는 한 줄짜리 껍데기라 칩이 여러 줄로 감길 수 없다. 그래서 껍데기
 * 규정(`inputShellClassName`)만 빌려 와 `flex-wrap`으로 다시 짰다. 칩 한 줄(30px)에
 * 위아래 여백을 맞춰 한 줄일 때 높이가 다른 입력과 같은 46px가 된다.
 *
 * Enter나 쉼표로 추가하고, 비어 있을 때 Backspace로 마지막 태그를 지운다.
 */
function TagInputExample() {
  const [tags, setTags] = useState(["고전", "성장소설"]);
  const [draft, setDraft] = useState("");

  /** 쉼표로 나눠 한꺼번에 추가한다 ("a, b"를 붙여넣어도 두 개가 된다) */
  const addTags = (text: string) => {
    const incoming = text
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);

    setTags([...new Set([...tags, ...incoming])]);
    setDraft("");
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return;

    if (e.key === "Enter") {
      e.preventDefault();
      addTags(draft);
    }
    if (e.key === "Backspace" && !draft) setTags(tags.slice(0, -1));
  };

  return (
    <div className={cn(inputShellClassName, "flex-wrap gap-1.5 py-[7px]")}>
      {tags.map((tag) => (
        <span
          key={tag}
          className="flex items-center rounded-[4px] border border-border pl-2 text-sm leading-7"
        >
          {tag}
          <button
            type="button"
            aria-label={`${tag} 삭제`}
            className="flex size-7 items-center justify-center rounded-[4px] text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
            onClick={() => setTags(tags.filter((item) => item !== tag))}
          >
            <XIcon className="size-3.5" aria-hidden="true" />
          </button>
        </span>
      ))}
      <input
        aria-label="태그"
        placeholder={tags.length ? "" : "태그를 입력하고 Enter"}
        className="h-[30px] min-w-24 flex-1 bg-transparent outline-none placeholder:text-muted-foreground"
        value={draft}
        // 쉼표는 keydown이 아니라 값에서 본다 — 모바일 키보드나 붙여넣기는
        // 쉼표의 keydown을 주지 않는다
        onChange={(e) =>
          e.target.value.includes(",")
            ? addTags(e.target.value)
            : setDraft(e.target.value)
        }
        onKeyDown={handleKeyDown}
        onBlur={() => addTags(draft)}
      />
    </div>
  );
}

/* ========================================================================== */
/* 6. 상태와 동작을 묶기                                                       */
/* ========================================================================== */

const TAKEN_IDS = ["admin", "book"];

function AsyncValidationExample() {
  const [value, setValue] = useState("");
  const [checked, setChecked] = useState("");

  // 실제 조회 대신 0.7초 뒤에 "확인이 끝났다"고 표시한다
  useEffect(() => {
    const timer = setTimeout(() => setChecked(value), 700);
    return () => clearTimeout(timer);
  }, [value]);

  const checking = value !== checked;
  const taken = TAKEN_IDS.includes(value);

  return (
    <FieldShell
      label="아이디"
      hint={
        checking ? "확인하고 있어요…" : "admin, book은 이미 쓰는 아이디예요."
      }
      error={
        !checking && value && taken ? "이미 쓰고 있는 아이디예요." : undefined
      }
      success={
        !checking && value && !taken ? "사용할 수 있는 아이디예요." : undefined
      }
    >
      {(a11y) => (
        <InputBase
          {...a11y}
          aria-busy={checking}
          value={value}
          onChange={(e) => setValue(e.target.value.trim())}
          rightSlot={
            checking && (
              <LoaderCircleIcon
                className="size-4 animate-spin motion-reduce:animate-none"
                aria-hidden="true"
              />
            )
          }
        />
      )}
    </FieldShell>
  );
}

const INVITE_LINK = "https://book-habit.example/invite/8f3k2";

function ReadonlyCopyExample() {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(INVITE_LINK);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // 클립보드 권한이 없으면 조용히 넘어간다 (값은 직접 선택해 복사할 수 있다)
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <InputBase
        aria-label="초대 링크"
        readOnly
        value={INVITE_LINK}
        inputClassName="font-mono text-sm"
        onFocus={(e) => e.target.select()}
        rightSlot={
          <InputIconButton
            icon={copied ? CheckIcon : CopyIcon}
            label={copied ? "복사했어요" : "초대 링크 복사"}
            onClick={copy}
          />
        }
      />
      <p className="text-sm leading-normal text-muted-foreground" role="status">
        {copied ? "클립보드에 복사했어요." : "입력칸을 누르면 전체가 선택돼요."}
      </p>
    </div>
  );
}

function InlineEditExample() {
  const [title, setTitle] = useState("데미안을 다시 읽고");
  const [draft, setDraft] = useState<string | null>(null);

  const save = () => {
    if (draft?.trim()) setTitle(draft.trim());
    setDraft(null);
  };

  if (draft === null) {
    return (
      <button
        type="button"
        className="group flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-left text-base outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
        onClick={() => setDraft(title)}
      >
        <span className="min-w-0 flex-1 truncate">{title}</span>
        <PencilIcon
          className="size-4 shrink-0 text-muted-foreground"
          aria-hidden="true"
        />
        <span className="sr-only">제목 수정</span>
      </button>
    );
  }

  return (
    <Input
      aria-label="제목 (Enter로 저장, Esc로 취소)"
      autoFocus
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={save}
      onKeyDown={(e) => {
        if (e.nativeEvent.isComposing) return;
        if (e.key === "Enter") save();
        if (e.key === "Escape") setDraft(null);
      }}
    />
  );
}

const SECRET = "bh_live_4f9a2c7e1d8b";

function MaskedValueExample() {
  const [visible, setVisible] = useState(false);
  const masked = `${"•".repeat(SECRET.length - 4)}${SECRET.slice(-4)}`;

  return (
    <InputBase
      aria-label="API 키"
      readOnly
      value={visible ? SECRET : masked}
      inputClassName="font-mono text-sm"
      rightSlot={
        <InputIconButton
          icon={visible ? EyeIcon : EyeOffIcon}
          label={visible ? "API 키 가리기" : "API 키 전체 보기"}
          onClick={() => setVisible((prev) => !prev)}
        />
      }
    />
  );
}

/* ========================================================================== */

export const PATTERN_PAGES: RecipePage[] = [
  {
    id: "patterns-slot",
    group: "패턴",
    name: "1. 안쪽 앞뒤",
    summary:
      '입력 안쪽 좌우에 무언가를 넣는 조합. 전부 InputBase의 슬롯으로 만듭니다. 장식 아이콘·지우기·보임 토글·카운터·달력 트리거는 "조합 예시 › InputBase로"에 있습니다.',
    recipes: [
      {
        title: "접두·접미 글자",
        uses: "InputBase + 글자 슬롯",
        description:
          "통화 기호, 주소 앞부분, 도메인, 단위처럼 값의 일부가 아닌 고정 글자를 입력 안에 둡니다.",
        Example: AffixExample,
        code: `<InputBase aria-label="가격" leftSlot={<span>₩</span>} />
<InputBase aria-label="웹사이트" leftSlot={<span className="text-sm">https://</span>} />
<InputBase aria-label="이메일 아이디" rightSlot={<span className="text-sm">@example.com</span>} />
<InputBase
  aria-label="무게"
  inputClassName="text-right font-mono"
  rightSlot={<span className="text-sm">kg</span>}
/>`,
      },
      {
        title: "단축키 힌트",
        uses: "InputBase + kbd",
        description:
          "이 입력으로 바로 오는 단축키를 알려줍니다. 여기서는 표시만 하고 단축키 자체는 걸지 않았습니다.",
        Example: ShortcutHintExample,
        code: `<InputBase
  aria-label="검색"
  leftSlot={<SearchIcon className="size-4" aria-hidden="true" />}
  rightSlot={<kbd className="rounded-[4px] border border-border px-1.5 font-mono text-xs">⌘K</kbd>}
/>`,
      },
      {
        title: "상태 표시",
        uses: "InputBase + 상태 아이콘",
        description:
          "확인 중·통과·오류를 오른쪽 아이콘으로 보여줍니다. 색만으로 전하지 않도록 아이콘에 이름을 붙이고, 오류는 aria-invalid도 함께 켭니다.",
        Example: StatusSlotExample,
        code: `<InputBase aria-busy rightSlot={<LoaderCircleIcon className="size-4 animate-spin" role="img" aria-label="확인 중" />} />
<InputBase rightSlot={<CheckIcon className="size-4 text-primary" role="img" aria-label="사용할 수 있어요" />} />
<InputBase aria-invalid rightSlot={<CircleAlertIcon className="size-4 text-destructive" role="img" aria-label="사용할 수 없어요" />} />`,
      },
      {
        title: "스테퍼",
        uses: "InputBase + InputIconButton × 2",
        description:
          "양쪽 슬롯에 증감 버튼을 둡니다. 직접 숫자를 쳐도 되고, 0에서는 줄이기 버튼이 비활성화됩니다.",
        Example: StepperExample,
        code: `<InputBase
  aria-label="권수"
  inputMode="numeric"
  inputClassName="text-center font-mono"
  value={count}
  onChange={(e) => setCount(Number(e.target.value.replace(/\\D/g, "")))}
  leftSlot={<InputIconButton icon={MinusIcon} label="한 권 줄이기" disabled={count <= 0} onClick={decrease} />}
  rightSlot={<InputIconButton icon={PlusIcon} label="한 권 늘리기" onClick={increase} />}
/>`,
      },
      {
        title: "슬롯 안의 선택 메뉴",
        uses: "InputBase + Popover (글자 버튼 트리거)",
        description:
          "단위나 국가번호처럼 입력과 한 몸인 선택지를 슬롯에 넣습니다. 아이콘이 아닌 글자 버튼이라 InputIconButton 대신 작은 트리거를 따로 만들었습니다.",
        Example: SlotMenuExample,
        code: `<InputBase
  aria-label="무게"
  rightSlot={
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger aria-label={"단위: " + unit} className="-my-1.5 -mr-2 flex h-9 items-center gap-1 rounded-lg px-2 text-sm hover:bg-accent">
        {unit}
        <ChevronDownIcon className="size-3.5" aria-hidden="true" />
      </PopoverTrigger>
      <PopoverContent align="end" className="w-auto p-1">
        {/* 선택지 버튼 목록 */}
      </PopoverContent>
    </Popover>
  }
/>`,
      },
    ],
  },
  {
    id: "patterns-group",
    group: "패턴",
    name: "2. 바깥에 나란히",
    summary:
      '입력 여러 개나 버튼을 한 줄로 묶는 조합. Input을 직접 배치합니다. 범위 입력과 "입력 옆에 버튼"은 "조합 예시 › Input으로"에도 있습니다.',
    recipes: [
      {
        title: "입력 + 버튼",
        uses: "form + Input + Button",
        description:
          "form으로 감싸면 Enter와 버튼 클릭이 같은 경로를 탑니다. Input(46px)과 기본 Button의 높이가 같아 그대로 맞습니다.",
        Example: CouponExample,
        code: `<form onSubmit={apply}>
  <div className="flex gap-2">
    <Input aria-label="쿠폰 코드" value={code} onChange={...} />
    <Button type="submit" disabled={!code.trim()}>적용</Button>
  </div>
</form>`,
      },
      {
        title: "셀렉트 + 입력",
        uses: "Select + Input",
        description:
          "선택지와 입력이 한 값을 이룹니다(국가번호 + 전화번호, 금액 + 통화). 셀렉트에는 고정 폭과 shrink-0을 줍니다.",
        Example: SelectAndInputExample,
        code: `<div className="flex gap-2">
  <Select value={code} onValueChange={setCode} items={COUNTRY_CODES}>
    <SelectTrigger aria-label="국가번호" className="w-24 shrink-0">
      <SelectValue />
    </SelectTrigger>
    <SelectContent>{/* SelectItem … */}</SelectContent>
  </Select>
  <Input aria-label="전화번호" inputMode="numeric" />
</div>`,
      },
      {
        title: "분할 입력 (인증번호)",
        uses: "fieldset + Input × 6",
        description:
          "한 칸에 한 글자. 치면 다음 칸으로 넘어가고, Backspace로 물러나며, 붙여넣으면 차례로 채워집니다. 첫 칸의 autoComplete=one-time-code로 문자 인증번호 자동 입력을 받습니다.",
        Example: OtpExample,
        code: `{digits.map((digit, index) => (
  <Input
    key={index}
    ref={(element) => { inputsRef.current[index] = element; }}
    aria-label={(index + 1) + "번째 숫자"}
    inputMode="numeric"
    autoComplete={index === 0 ? "one-time-code" : "off"}
    className="w-11 px-0 text-center font-mono"
    value={digit}
    onFocus={(e) => e.target.select()}             // 치면 그 칸을 덮어쓴다
    onChange={(e) => fillFrom(index, e.target.value)} // 여러 글자가 한 번에 와도 차례로
    onKeyDown={(e) => handleKeyDown(index, e)}   // Backspace, ←, →
    onPaste={(e) => handlePaste(index, e)}       // 차례로 채우기
  />
))}`,
      },
      {
        title: "테두리 이어 붙이기",
        uses: "JoinedGroup + JoinedAddon",
        standalone: true,
        description:
          "기존 세 층으로는 안 되는 조합입니다. 각 입력이 자기 테두리와 둥근 모서리를 갖고 있어서, 안쪽 모서리를 직각으로 만들고 테두리를 1px 겹치는 그룹을 따로 만들었습니다. 포커스된 칸은 위로 올라와 링이 가려지지 않습니다.",
        Example: JoinedExample,
        code: `function JoinedGroup({ children }) {
  return (
    <div
      role="group"
      className={cn(
        "flex",
        "[&>*]:relative [&>*]:rounded-none",
        "[&>*:first-child]:rounded-l-lg [&>*:last-child]:rounded-r-lg",
        "[&>*:not(:first-child)]:-ml-px",
        "[&>*:focus-visible]:z-10 [&>*:focus-within]:z-10",
      )}
    >
      {children}
    </div>
  );
}

<JoinedGroup>
  <JoinedAddon>https://</JoinedAddon>
  <Input aria-label="도메인" placeholder="example" />
  <JoinedAddon>.com</JoinedAddon>
</JoinedGroup>`,
      },
    ],
  },
  {
    id: "patterns-field",
    group: "패턴",
    name: "3. 위아래",
    summary:
      "입력 위아래에 붙는 것들. FormInput은 라벨과 에러만 가지므로, 나머지 자리를 가진 필드 껍데기(FieldShell)를 새로 만들어 조합했습니다.",
    recipes: [
      {
        title: "안내 문구와 에러",
        uses: "FieldShell + Input",
        standalone: true,
        description:
          "평소에는 안내가, 잘못 치면 그 자리에 에러가 나옵니다. 껍데기가 자식에게 id와 aria 속성을 넘겨주므로 안의 컨트롤은 무엇이든 됩니다. 대문자나 한글을 쳐 보세요.",
        Example: HintAndErrorExample,
        code: `<FieldShell
  label="서재 주소"
  hint="영문 소문자, 숫자, 하이픈으로 3자 이상."
  error={error}
>
  {(a11y) => <Input {...a11y} value={value} onChange={...} />}
</FieldShell>

// a11y = { id, "aria-describedby", "aria-invalid", "aria-required" }`,
      },
      {
        title: "필수·선택 표시",
        uses: "FieldShell + Input",
        standalone: true,
        description:
          "라벨 옆에 글자로 표시합니다. 빨간 별표를 쓰지 않은 이유는, 이 디자인에서 빨강이 오류와 되돌릴 수 없는 동작 전용이기 때문입니다. 필수는 aria-required로도 전달됩니다.",
        Example: RequiredOptionalExample,
        code: `<FieldShell label="제목" required>
  {(a11y) => <Input {...a11y} />}
</FieldShell>
<FieldShell label="부제" optional>
  {(a11y) => <Input {...a11y} />}
</FieldShell>`,
      },
      {
        title: "라벨 옆 링크",
        uses: "FieldShell + labelAction",
        standalone: true,
        description: "라벨 줄 오른쪽 끝에 보조 동작을 둡니다.",
        Example: LabelActionExample,
        code: `<FieldShell
  label="비밀번호"
  labelAction={<a href="/forgot" className="text-sm text-primary hover:underline">비밀번호를 잊으셨나요?</a>}
>
  {(a11y) => <Input {...a11y} type="password" />}
</FieldShell>`,
      },
      {
        title: "글자 수 카운터 (아래)",
        uses: "FieldShell + counter",
        standalone: true,
        description:
          "카운터를 입력 밖 아래 오른쪽에 둡니다. 안내 문구와 같은 줄을 나눠 쓰고, 둘 다 aria-describedby로 이어집니다.",
        Example: CounterBelowExample,
        code: `<FieldShell
  label="한 줄 소개"
  hint="프로필에 보여요."
  counter={bio.length + "/40"}
>
  {(a11y) => <Input {...a11y} maxLength={40} value={bio} onChange={...} />}
</FieldShell>`,
      },
      {
        title: "비밀번호 강도",
        uses: "FieldShell + InputBase + 강도 막대",
        standalone: true,
        description:
          "입력 아래에 네 칸짜리 막대를 둡니다. 막대는 장식(aria-hidden)이고, 강도는 안내 줄의 글자로 전합니다.",
        Example: StrengthExample,
        code: `<FieldShell label="새 비밀번호" hint={"강도: " + STRENGTH_LABELS[score]}>
  {(a11y) => (
    <>
      <InputBase {...a11y} type={visible ? "text" : "password"} rightSlot={/* 보임 토글 */} />
      <div className="flex gap-1" aria-hidden="true">
        {[1, 2, 3, 4].map((step) => (
          <span key={step} className={cn("h-1 flex-1 rounded-full", step <= score ? "bg-primary" : "bg-muted")} />
        ))}
      </div>
    </>
  )}
</FieldShell>`,
      },
      {
        title: "플로팅 라벨",
        uses: "Input + label",
        standalone: true,
        description:
          '비어 있을 때는 라벨이 입력 안에 있다가 포커스하거나 값이 생기면 위로 올라갑니다. placeholder에 공백 한 칸을 주고 :placeholder-shown으로 "비어 있음"을 CSS만으로 판단합니다.',
        Example: FloatingLabelExample,
        code: `<div className="relative">
  <Input id={id} placeholder=" " className="peer pt-4.5 pb-0.5" />
  <label
    htmlFor={id}
    className={cn(
      "pointer-events-none absolute left-3 text-muted-foreground transition-all",
      "top-1 text-xs",
      "peer-placeholder-shown:top-3 peer-placeholder-shown:text-base",
      "peer-focus:top-1 peer-focus:text-xs",
    )}
  >
    도서명
  </label>
</div>`,
      },
    ],
  },
  {
    id: "patterns-format",
    group: "패턴",
    name: "4. 포맷",
    summary:
      "치는 동안 모양을 잡는 조합. 숫자만으로 이뤄진 포맷은 InputBase의 format으로 되고, 소수점이 들어가면 따로 구현해야 합니다.",
    recipes: [
      {
        title: "자릿수 묶음 포맷",
        uses: "InputBase(format) + groupDigits",
        description:
          "묶음 크기와 구분자만 주면 포매터가 됩니다. 중간을 고치거나 구분자 위에서 지워도 커서가 제자리에 남습니다.",
        Example: FormatterGridExample,
        code: `const groupDigits = (sizes: number[], separator: string) => (digits: string) => {
  // 넘치는 숫자는 자르고, 구분자는 뒤에 숫자가 있을 때만 넣는다
  ...
};

<InputBase aria-label="전화번호" format={groupDigits([3, 4, 4], "-")} />
<InputBase aria-label="카드번호" format={groupDigits([4, 4, 4, 4], " ")} />
<InputBase aria-label="유효기간" format={groupDigits([2, 2], "/")} />
<InputBase aria-label="사업자번호" format={groupDigits([3, 2, 5], "-")} />`,
      },
      {
        title: "금액 (정수)",
        uses: "InputBase(format) + toLocaleString",
        description:
          "천 단위 콤마. 폼이 들고 있는 값은 콤마가 붙은 문자열이라, 숫자가 필요하면 콤마를 걷어냅니다.",
        Example: IntegerAmountExample,
        code: `const formatInteger = (digits: string) =>
  digits ? Number(digits.slice(0, 12)).toLocaleString("ko-KR") : "";

<InputBase
  aria-label="금액"
  format={formatInteger}
  inputClassName="text-right font-mono"
  leftSlot={<span>₩</span>}
/>`,
      },
      {
        title: "금액 (소수점)",
        uses: "InputBase + 직접 만든 onChange",
        standalone: true,
        description:
          'format은 숫자 전용이라 소수점이 걸러집니다. 그래서 format을 쓰지 않고 같은 원리를 "숫자 + 소수점" 기준으로 직접 구현했습니다. 소수 둘째 자리까지 받고, 두 번째 소수점은 무시합니다.',
        Example: DecimalAmountExample,
        code: `const handleChange = (e) => {
  const input = e.target;
  const caret = input.selectionStart ?? input.value.length;

  // 커서 앞의 "의미 있는 글자(숫자·소수점)" 수를 세어 두고
  const before = cleanDecimal(input.value.slice(0, caret)).length;
  const formatted = formatDecimal(cleanDecimal(input.value));

  // 포맷 후 같은 자리로 되돌린다
  const position = caretAfterSignificant(formatted, before);
  input.value = formatted;
  input.setSelectionRange(position, position);
  setAmount(formatted);
};

<InputBase inputMode="decimal" value={amount} onChange={handleChange} leftSlot={<span>$</span>} />`,
      },
    ],
  },
  {
    id: "patterns-popup",
    group: "패턴",
    name: "5. 아래로 펼치기",
    summary:
      '입력 아래에 목록이 뜨는 조합. 달력은 "조합 예시 › InputBase로"에 있습니다. 여기 있는 것들은 목록 부분을 새로 만들었습니다.',
    recipes: [
      {
        title: "자동완성",
        uses: "InputBase + 직접 만든 목록",
        standalone: true,
        description:
          "치면 후보가 뜨고, 위아래 화살표로 옮겨 Enter로 고릅니다. 포커스는 계속 입력칸에 있습니다. Popover를 쓰지 않은 이유는 열릴 때 포커스를 가져가 타이핑이 끊기기 때문입니다.",
        Example: AutocompleteExample,
        code: `<div className="relative">
  <InputBase
    role="combobox"
    aria-expanded={visible}
    aria-controls={listId}
    aria-autocomplete="list"
    aria-activedescendant={visible ? listId + "-" + activeIndex : undefined}
    value={value}
    onChange={...}
    onKeyDown={handleKeyDown}   // ↑ ↓ Enter Esc
  />
  {visible && (
    <ul id={listId} role="listbox" className="absolute inset-x-0 top-full z-20 mt-2 …">
      {matches.map((option, index) => (
        <li
          id={listId + "-" + index}
          role="option"
          aria-selected={index === activeIndex}
          onMouseDown={(e) => { e.preventDefault(); pick(option); }}
        >
          {option}
        </li>
      ))}
    </ul>
  )}
</div>`,
      },
      {
        title: "최근 검색어",
        uses: "같은 목록, 빈 값에서도 표시",
        standalone: true,
        description:
          "자동완성과 같은 부품입니다. 아무것도 안 쳤을 때도 목록을 보여준다는 점만 다릅니다.",
        Example: RecentSearchExample,
        code: `<Suggest
  label="검색"
  options={recentKeywords}
  showWhenEmpty
  listLabel="최근 검색어"
/>`,
      },
      {
        title: "태그 입력",
        uses: "inputShellClassName + 칩 + input",
        standalone: true,
        description:
          "고른 값이 입력 안에 칩으로 쌓입니다. InputBase는 한 줄짜리라 칩이 감길 수 없어서, 껍데기 규정만 빌려 flex-wrap으로 다시 짰습니다. Enter나 쉼표로 추가하고, 비어 있을 때 Backspace로 마지막 태그를 지웁니다.",
        Example: TagInputExample,
        code: `<div className={cn(inputShellClassName, "flex-wrap gap-1.5 py-[7px]")}>
  {tags.map((tag) => (
    <span key={tag} className="flex items-center rounded-[4px] border border-border pl-2 text-sm leading-7">
      {tag}
      <button type="button" aria-label={tag + " 삭제"} onClick={() => remove(tag)}>
        <XIcon className="size-3.5" aria-hidden="true" />
      </button>
    </span>
  ))}
  <input
    aria-label="태그"
    className="h-[30px] min-w-24 flex-1 bg-transparent outline-none"
    value={draft}
    onChange={(e) =>
      e.target.value.includes(",") ? addTags(e.target.value) : setDraft(e.target.value)
    }
    onKeyDown={handleKeyDown}   // Enter로 추가, 빈 칸에서 Backspace로 삭제
  />
</div>`,
      },
    ],
  },
  {
    id: "patterns-behavior",
    group: "패턴",
    name: "6. 상태와 동작",
    summary:
      '입력에 시간이나 모드가 얽히는 조합. 디바운스 검색은 "조합 예시 › InputBase로"의 "조회 중 표시"에 있습니다.',
    recipes: [
      {
        title: "비동기 검증",
        uses: "FieldShell + InputBase + 스피너",
        standalone: true,
        description:
          "입력이 멈추면 확인하고, 그동안 스피너를 보입니다. 결과는 아래 줄의 성공·에러 문구로 나옵니다. admin이나 book을 쳐 보세요.",
        Example: AsyncValidationExample,
        code: `<FieldShell
  label="아이디"
  hint={checking ? "확인하고 있어요…" : undefined}
  error={!checking && taken ? "이미 쓰고 있는 아이디예요." : undefined}
  success={!checking && value && !taken ? "사용할 수 있는 아이디예요." : undefined}
>
  {(a11y) => (
    <InputBase
      {...a11y}
      aria-busy={checking}
      value={value}
      onChange={...}
      rightSlot={checking && <LoaderCircleIcon className="size-4 animate-spin" aria-hidden="true" />}
    />
  )}
</FieldShell>`,
      },
      {
        title: "읽기 전용 + 복사",
        uses: "InputBase(readOnly) + InputIconButton",
        description:
          "고칠 수 없지만 가져갈 수 있는 값. 누르면 전체가 선택되고, 복사하면 아이콘과 버튼 이름이 잠깐 바뀝니다.",
        Example: ReadonlyCopyExample,
        code: `<InputBase
  aria-label="초대 링크"
  readOnly
  value={link}
  onFocus={(e) => e.target.select()}
  rightSlot={
    <InputIconButton
      icon={copied ? CheckIcon : CopyIcon}
      label={copied ? "복사했어요" : "초대 링크 복사"}
      onClick={copy}
    />
  }
/>`,
      },
      {
        title: "인라인 편집",
        uses: "button ↔ Input",
        description:
          "평소에는 글자로 보이다가 누르면 입력으로 바뀝니다. Enter나 포커스 이탈로 저장하고 Esc로 취소합니다.",
        Example: InlineEditExample,
        code: `draft === null ? (
  <button type="button" onClick={() => setDraft(title)}>
    {title}
    <PencilIcon className="size-4" aria-hidden="true" />
    <span className="sr-only">제목 수정</span>
  </button>
) : (
  <Input
    autoFocus
    value={draft}
    onChange={(e) => setDraft(e.target.value)}
    onBlur={save}
    onKeyDown={(e) => {
      if (e.key === "Enter") save();
      if (e.key === "Escape") setDraft(null);
    }}
  />
)`,
      },
      {
        title: "가려진 값",
        uses: "InputBase(readOnly) + InputIconButton",
        description:
          "끝 네 자리만 보이다가 버튼으로 전체를 봅니다. 비밀번호와 달리 type을 바꾸지 않고 보여줄 문자열 자체를 바꿉니다.",
        Example: MaskedValueExample,
        code: `<InputBase
  aria-label="API 키"
  readOnly
  value={visible ? secret : "•".repeat(secret.length - 4) + secret.slice(-4)}
  rightSlot={
    <InputIconButton
      icon={visible ? EyeIcon : EyeOffIcon}
      label={visible ? "API 키 가리기" : "API 키 전체 보기"}
      onClick={() => setVisible((prev) => !prev)}
    />
  }
/>`,
      },
    ],
  },
];
