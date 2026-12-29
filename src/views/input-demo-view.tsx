"use client";

import { format } from "date-fns";
import { CalendarIcon, MailIcon, SearchIcon, XIcon } from "lucide-react";
import { useState } from "react";

import { PATTERN_PAGES } from "./input-demo-patterns";
import {
  Story,
  StorybookView,
  type ComponentDoc,
  type DemoPage,
} from "./demo-storybook";
import { RECIPE_PAGES } from "./input-demo-recipes";
import { RATING_INPUT_DOC } from "./rating-input-demo-doc";
import { TEXTAREA_DOCS } from "./textarea-demo-docs";
import {
  Calendar,
  FormInput,
  Input,
  InputBase,
  InputDatepicker,
  InputIconButton,
  InputTimepicker,
  PasswordInput,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/shared/ui";

/**
 * `shared/ui`의 input 계열을 스토리북 형식으로 보여주는 쇼케이스 화면.
 *
 * 틀(목록 + 문서 레이아웃)은 `demo-storybook`이 맡고, 여기는 내용만 든다.
 *
 * 날짜·시간 값은 고정해 둔다 — 현재 시각을 기준으로 만들면 서버·클라이언트
 * 타임존 차이로 하이드레이션이 어긋날 수 있다.
 */

const SAMPLE_DATE = new Date(2026, 7, 15, 9, 30, 0);
const RANGE_FROM = new Date(2026, 0, 1);
const RANGE_TO = new Date(2026, 11, 31);

const formatDateValue = (date: Date | undefined) =>
  date ? format(date, "yyyy-MM-dd") : "undefined";

const formatTimeValue = (date: Date | undefined, withSeconds = false) =>
  date ? format(date, withSeconds ? "HH:mm:ss" : "HH:mm") : "undefined";

function InputStories() {
  return (
    <>
      <Story name="기본">
        <Input aria-label="기본 입력" placeholder="내용을 입력하세요" />
      </Story>
      <Story name="값 있음">
        <Input aria-label="값이 있는 입력" defaultValue="데미안" />
      </Story>
      <Story name="에러 (aria-invalid)">
        <Input aria-label="에러 입력" aria-invalid defaultValue="잘못된 값" />
      </Story>
      <Story name="비활성">
        <Input
          aria-label="비활성 입력"
          disabled
          defaultValue="수정할 수 없음"
        />
      </Story>
    </>
  );
}

/**
 * 데모용 숫자 포매터. 포매터 규칙 두 가지를 그대로 따른다:
 * 넘치는 숫자는 잘라내고, 구분자는 뒤에 숫자가 있을 때만 넣는다.
 */
const formatDateDigits = (digits: string) => {
  const d = digits.slice(0, 8);
  if (d.length <= 4) return d;
  if (d.length <= 6) return `${d.slice(0, 4)}-${d.slice(4)}`;
  return `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6)}`;
};

const formatPhoneDigits = (digits: string) => {
  const d = digits.slice(0, 11);
  if (d.length <= 3) return d;
  if (d.length <= 7) return `${d.slice(0, 3)}-${d.slice(3)}`;
  return `${d.slice(0, 3)}-${d.slice(3, 7)}-${d.slice(7)}`;
};

function InputBaseStories() {
  const [query, setQuery] = useState("데미안");
  const [both, setBoth] = useState("느린 우체국");
  const [date, setDate] = useState("");
  const [phone, setPhone] = useState("010-1234-5678");
  const [picked, setPicked] = useState<Date | undefined>(SAMPLE_DATE);

  return (
    <>
      <Story name="슬롯 없음">
        <InputBase
          aria-label="슬롯 없는 입력"
          placeholder="내용을 입력하세요"
        />
      </Story>
      <Story name="왼쪽 장식 아이콘">
        <InputBase
          aria-label="책 검색"
          placeholder="책 제목, 저자"
          leftSlot={<SearchIcon className="size-4" aria-hidden="true" />}
        />
      </Story>
      <Story name="오른쪽 버튼 (지우기)" value={JSON.stringify(query)}>
        <InputBase
          aria-label="검색어"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          rightSlot={
            query && (
              <InputIconButton
                icon={XIcon}
                label="검색어 지우기"
                onClick={() => setQuery("")}
              />
            )
          }
        />
      </Story>
      <Story name="양쪽 동시 (돋보기 + 지우기)" value={JSON.stringify(both)}>
        <InputBase
          aria-label="책 검색"
          value={both}
          onChange={(e) => setBoth(e.target.value)}
          leftSlot={<SearchIcon className="size-4" aria-hidden="true" />}
          rightSlot={
            both && (
              <InputIconButton
                icon={XIcon}
                label="검색어 지우기"
                onClick={() => setBoth("")}
              />
            )
          }
        />
      </Story>
      <Story name="슬롯에 Popover 트리거" value={formatDateValue(picked)}>
        <InputBase
          aria-label="고른 날짜"
          readOnly
          value={picked ? format(picked, "yyyy-MM-dd") : ""}
          placeholder="달력에서 고르세요"
          leftSlot={
            <Popover>
              <PopoverTrigger
                render={
                  <InputIconButton icon={CalendarIcon} label="달력 열기" />
                }
              />
              <PopoverContent align="start" className="w-auto p-2">
                <Calendar
                  mode="single"
                  selected={picked}
                  defaultMonth={picked ?? SAMPLE_DATE}
                  onSelect={setPicked}
                />
              </PopoverContent>
            </Popover>
          }
        />
      </Story>
      <Story name="포매터: 날짜 (YYYY-MM-DD)" value={JSON.stringify(date)}>
        <InputBase
          aria-label="날짜"
          placeholder="YYYY-MM-DD"
          format={formatDateDigits}
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
      </Story>
      <Story name="포매터: 전화번호 (값 있음)" value={JSON.stringify(phone)}>
        <InputBase
          aria-label="전화번호"
          placeholder="010-0000-0000"
          format={formatPhoneDigits}
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
      </Story>
      <Story name="포매터: 비제어 (defaultValue)">
        <InputBase
          aria-label="비제어 날짜"
          placeholder="YYYY-MM-DD"
          format={formatDateDigits}
          defaultValue="2026-08-15"
        />
      </Story>
      <Story name="에러 (aria-invalid)">
        <InputBase
          aria-label="에러 입력"
          aria-invalid
          defaultValue="잘못된 값"
          leftSlot={<MailIcon className="size-4" aria-hidden="true" />}
        />
      </Story>
      <Story name="비활성">
        <InputBase
          aria-label="비활성 입력"
          disabled
          defaultValue="수정할 수 없음"
          leftSlot={<SearchIcon className="size-4" aria-hidden="true" />}
          rightSlot={
            <InputIconButton icon={XIcon} label="검색어 지우기" disabled />
          }
        />
      </Story>
    </>
  );
}

function FormInputStories() {
  const [query, setQuery] = useState("데미안");

  return (
    <>
      <Story name="기본">
        <FormInput id="demo-form-default" label="이름" placeholder="홍길동" />
      </Story>
      <Story name="왼쪽 아이콘 (장식)">
        <FormInput
          id="demo-form-icon-left"
          label="이메일"
          type="email"
          icon={MailIcon}
          placeholder="book@example.com"
        />
      </Story>
      <Story name="오른쪽 아이콘 (장식)">
        <FormInput
          id="demo-form-icon-right"
          label="검색어"
          icon={SearchIcon}
          iconPosition="right"
          placeholder="책 제목"
        />
      </Story>
      <Story name="클릭 가능한 아이콘 (지우기)" value={JSON.stringify(query)}>
        <FormInput
          id="demo-form-icon-click"
          label="검색어"
          icon={XIcon}
          iconPosition="right"
          onIconClick={() => setQuery("")}
          iconLabel="검색어 지우기"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </Story>
      <Story name="에러">
        <FormInput
          id="demo-form-error"
          label="이메일"
          type="email"
          icon={MailIcon}
          defaultValue="book@"
          error="이메일 형식이 올바르지 않습니다."
        />
      </Story>
      <Story name="비활성">
        <FormInput
          id="demo-form-disabled"
          label="이메일"
          icon={MailIcon}
          defaultValue="book@example.com"
          disabled
        />
      </Story>
      <Story name="라벨 없음">
        <FormInput
          id="demo-form-no-label"
          aria-label="책 검색"
          icon={SearchIcon}
          placeholder="책 제목, 저자"
        />
      </Story>
    </>
  );
}

function PasswordInputStories() {
  return (
    <>
      <Story name="기본">
        <PasswordInput
          id="demo-password-default"
          label="비밀번호"
          defaultValue="book-habit"
        />
      </Story>
      <Story name="에러">
        <PasswordInput
          id="demo-password-error"
          label="비밀번호"
          defaultValue="1234"
          error="비밀번호는 8자 이상이어야 합니다."
        />
      </Story>
      <Story name="비활성">
        <PasswordInput
          id="demo-password-disabled"
          label="비밀번호"
          defaultValue="book-habit"
          disabled
        />
      </Story>
    </>
  );
}

function InputDatepickerStories() {
  const [empty, setEmpty] = useState<Date | undefined>(undefined);
  const [filled, setFilled] = useState<Date | undefined>(SAMPLE_DATE);
  const [ranged, setRanged] = useState<Date | undefined>(undefined);
  const [errored, setErrored] = useState<Date | undefined>(undefined);

  return (
    <>
      <Story name="기본 (빈 값)" value={formatDateValue(empty)}>
        <InputDatepicker
          id="demo-date-empty"
          label="날짜"
          value={empty}
          onChange={setEmpty}
        />
      </Story>
      <Story name="값 있음" value={formatDateValue(filled)}>
        <InputDatepicker
          id="demo-date-filled"
          label="날짜"
          value={filled}
          onChange={setFilled}
        />
      </Story>
      <Story name="범위 제한 (2026년만)" value={formatDateValue(ranged)}>
        <InputDatepicker
          id="demo-date-range"
          label="2026년의 날짜"
          value={ranged}
          onChange={setRanged}
          fromDate={RANGE_FROM}
          toDate={RANGE_TO}
        />
      </Story>
      <Story name="외부 에러" value={formatDateValue(errored)}>
        <InputDatepicker
          id="demo-date-error"
          label="생년월일"
          value={errored}
          onChange={setErrored}
          error="생년월일을 입력해주세요."
        />
      </Story>
      <Story name="비활성">
        <InputDatepicker
          id="demo-date-disabled"
          label="날짜"
          value={SAMPLE_DATE}
          onChange={() => {}}
          disabled
        />
      </Story>
    </>
  );
}

function InputTimepickerStories() {
  const [empty, setEmpty] = useState<Date | undefined>(undefined);
  const [filled, setFilled] = useState<Date | undefined>(SAMPLE_DATE);
  const [seconds, setSeconds] = useState<Date | undefined>(SAMPLE_DATE);
  const [errored, setErrored] = useState<Date | undefined>(undefined);

  return (
    <>
      <Story name="기본 (빈 값)" value={formatTimeValue(empty)}>
        <InputTimepicker
          id="demo-time-empty"
          label="시간"
          value={empty}
          onChange={setEmpty}
        />
      </Story>
      <Story name="값 있음" value={formatTimeValue(filled)}>
        <InputTimepicker
          id="demo-time-filled"
          label="시간"
          value={filled}
          onChange={setFilled}
        />
      </Story>
      <Story name="초 포함" value={formatTimeValue(seconds, true)}>
        <InputTimepicker
          id="demo-time-seconds"
          label="시간"
          value={seconds}
          onChange={setSeconds}
          showSeconds
        />
      </Story>
      <Story name="에러" value={formatTimeValue(errored)}>
        <InputTimepicker
          id="demo-time-error"
          label="시작 시간"
          value={errored}
          onChange={setErrored}
          error="시작 시간을 입력해주세요."
        />
      </Story>
      <Story name="비활성">
        <InputTimepicker
          id="demo-time-disabled"
          label="시간"
          value={SAMPLE_DATE}
          onChange={() => {}}
          disabled
        />
      </Story>
    </>
  );
}

function AlignmentStories() {
  const [date, setDate] = useState<Date | undefined>(SAMPLE_DATE);
  const [time, setTime] = useState<Date | undefined>(SAMPLE_DATE);

  return (
    <div className="col-span-full flex flex-wrap items-start gap-4">
      <FormInput
        id="demo-align-text"
        label="제목"
        defaultValue="데미안"
        className="w-48"
      />
      <InputDatepicker
        id="demo-align-date"
        label="날짜"
        value={date}
        onChange={setDate}
        className="w-48"
      />
      <InputTimepicker
        id="demo-align-time"
        label="시간"
        value={time}
        onChange={setTime}
      />
    </div>
  );
}

const DOCS: ComponentDoc[] = [
  {
    id: "input",
    group: "Inputs",
    name: "Input",
    path: "shared/ui/input/input.tsx",
    summary:
      "상태 없는 한 줄 입력 프리미티브. 라벨과 에러 문구가 필요하면 FormInput을 씁니다.",
    Stories: InputStories,
    a11y: [
      "라벨을 포함하지 않습니다. 호출부가 <label htmlFor>로 연결하거나 aria-label을 줘야 합니다.",
      "에러는 aria-invalid로 켭니다. 보더와 링이 destructive로 바뀌지만 문구는 따로 그려야 합니다.",
      "focus·disabled·error가 모두 CSS 선택자로만 표현되어 서버 컴포넌트에서도 쓸 수 있습니다.",
    ],
    props: [
      {
        name: "...props",
        type: 'ComponentProps<"input">',
        defaultValue: "—",
        description: "네이티브 input 속성을 그대로 받습니다.",
      },
      {
        name: "aria-invalid",
        type: "boolean",
        defaultValue: "false",
        description: "에러 스타일을 켭니다.",
      },
      {
        name: "className",
        type: "string",
        defaultValue: "—",
        description: "input 자체에 덧붙는 클래스.",
      },
    ],
    screens: ["FormInput 내부"],
  },
  {
    id: "input-base",
    group: "Inputs",
    name: "InputBase",
    path: "shared/ui/input/input-base.tsx",
    summary:
      "좌우 슬롯과 숫자 포매터를 가진 기본 입력. 라벨과 에러 문구는 포함하지 않습니다.",
    Stories: InputBaseStories,
    a11y: [
      "라벨을 포함하지 않습니다. 호출부가 <label htmlFor>로 연결하거나 aria-label을 줘야 합니다.",
      "슬롯의 버튼은 InputIconButton을 씁니다. label이 필수라 이름 없는 아이콘 버튼이 생기지 않습니다. 장식 아이콘에는 aria-hidden을 줍니다.",
      "에러는 안쪽 input의 aria-invalid로 켭니다. 껍데기가 그걸 보고 보더와 링을 바꿉니다.",
      "format을 주면 중간을 고쳐도 커서가 제자리에 남고, 구분자 위에서 지우면 이웃 숫자가 지워집니다. 한글 조합 중에는 포맷하지 않습니다.",
      "format을 주면 inputMode가 numeric이 되어 모바일에서 숫자 키패드가 뜹니다.",
      "disabled는 input에만 걸립니다. 슬롯에 넣은 버튼은 호출부가 직접 disabled를 줘야 합니다.",
    ],
    props: [
      {
        name: "leftSlot",
        type: "ReactNode",
        defaultValue: "—",
        description:
          "입력 왼쪽 자리. 아이콘, InputIconButton, Popover 트리거 등.",
      },
      {
        name: "rightSlot",
        type: "ReactNode",
        defaultValue: "—",
        description: "입력 오른쪽 자리.",
      },
      {
        name: "format",
        type: "(digits: string) => string",
        defaultValue: "—",
        description:
          "숫자 전용 포매터. onChange의 e.target.value는 포맷된 값입니다.",
      },
      {
        name: "className",
        type: "string",
        defaultValue: "—",
        description: "바깥 껍데기에 붙습니다.",
      },
      {
        name: "inputClassName",
        type: "string",
        defaultValue: "—",
        description: "input 자체에 붙습니다.",
      },
      {
        name: "ref",
        type: "Ref<HTMLInputElement>",
        defaultValue: "—",
        description: "안쪽 input에 연결됩니다.",
      },
      {
        name: "InputIconButton: icon",
        type: "LucideIcon",
        defaultValue: "필수",
        description: "16px로 그려집니다.",
      },
      {
        name: "InputIconButton: label",
        type: "string",
        defaultValue: "필수",
        description: "버튼의 접근성 이름.",
      },
    ],
    propsNote:
      "그 외 네이티브 input 속성(value, onChange, placeholder 등)을 모두 받습니다. InputIconButton은 버튼 속성(onClick, disabled 등)을 받습니다.",
    screens: [],
  },
  {
    id: "form-input",
    group: "Inputs",
    name: "FormInput",
    path: "shared/ui/form-input.tsx",
    summary:
      "Label + Input + 에러 문구를 묶은 조합. 좌우 한쪽에 아이콘을 둘 수 있습니다.",
    Stories: FormInputStories,
    a11y: [
      "id로 라벨과 입력을 연결합니다. 라벨이 없으면 aria-label을 직접 줘야 합니다.",
      "error가 있으면 aria-invalid가 켜지고, 문구가 aria-describedby(`{id}-error`)로 이어집니다.",
      "에러 문구는 role=alert라 나타날 때 스크린리더가 읽습니다.",
      "onIconClick을 주면 아이콘이 버튼이 되고 iconLabel이 타입으로 강제됩니다. 장식 아이콘은 aria-hidden입니다.",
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
        defaultValue: "—",
        description: "입력 위에 보이는 라벨.",
      },
      {
        name: "error",
        type: "string",
        defaultValue: "—",
        description: "있으면 에러 상태가 되고 문구가 아래에 나옵니다.",
      },
      {
        name: "icon",
        type: "LucideIcon",
        defaultValue: "—",
        description: "16px 아이콘.",
      },
      {
        name: "iconPosition",
        type: '"left" | "right"',
        defaultValue: '"left"',
        description: "아이콘 위치.",
      },
      {
        name: "onIconClick",
        type: "() => void",
        defaultValue: "—",
        description: "주면 아이콘이 버튼으로 렌더링됩니다.",
      },
      {
        name: "iconLabel",
        type: "string",
        defaultValue: "onIconClick과 함께 필수",
        description: "아이콘 버튼의 접근성 이름.",
      },
      {
        name: "className",
        type: "string",
        defaultValue: "—",
        description: "바깥 wrapper에 붙습니다.",
      },
      {
        name: "inputClassName",
        type: "string",
        defaultValue: "—",
        description: "input 자체에 붙습니다.",
      },
    ],
    propsNote:
      "그 외 네이티브 input 속성(value, onChange, type 등)을 모두 받습니다.",
    screens: ["로그인", "회원가입", "책 검색", "독서 목표 만들기"],
  },
  {
    id: "password-input",
    group: "Inputs",
    name: "PasswordInput",
    path: "shared/ui/password-input.tsx",
    summary:
      "표시/숨김 토글이 붙은 비밀번호 입력. FormInput의 오른쪽 아이콘 자리를 씁니다.",
    Stories: PasswordInputStories,
    a11y: [
      '토글 버튼의 이름이 상태에 따라 "비밀번호 표시" / "비밀번호 숨기기"로 바뀝니다.',
      "라벨·에러 연결은 FormInput과 같습니다.",
    ],
    props: [
      {
        name: "id",
        type: "string",
        defaultValue: "필수",
        description: "FormInput과 같습니다.",
      },
      {
        name: "label",
        type: "string",
        defaultValue: "—",
        description: "입력 위에 보이는 라벨.",
      },
      {
        name: "error",
        type: "string",
        defaultValue: "—",
        description: "에러 문구.",
      },
    ],
    propsNote:
      "FormInput의 props 중 type · icon · iconPosition · onIconClick · iconLabel은 받지 않습니다(토글이 그 자리를 씁니다).",
    screens: ["로그인", "회원가입"],
  },
  {
    id: "input-datepicker",
    group: "Inputs",
    name: "InputDatepicker",
    path: "shared/ui/input-datepicker",
    summary:
      "숫자만 치면 YYYY-MM-DD로 포맷되는 날짜 입력. 달력 팝오버로도 고를 수 있습니다.",
    Stories: InputDatepickerStories,
    a11y: [
      '달력 버튼은 "달력 열기", 지우기 버튼은 "날짜 지우기"로 읽힙니다.',
      "형식·범위 오류와 쓰다 만 날짜는 내부 에러로 표시되고, 외부 error와 같은 방식(aria-invalid + aria-describedby)으로 이어집니다.",
      "중간을 고쳐도 커서가 제자리에 남습니다. 구분자(-) 위에서 지우면 이웃 숫자가 지워집니다.",
      "inputMode=numeric이라 모바일에서 숫자 키패드가 뜹니다.",
      "날짜가 완성되기 전까지 폼 값은 undefined입니다.",
    ],
    props: [
      {
        name: "value",
        type: "Date | undefined",
        defaultValue: "필수",
        description: "선택된 날짜.",
      },
      {
        name: "onChange",
        type: "(date: Date | undefined) => void",
        defaultValue: "필수",
        description: "값만 넘깁니다. RHF의 onChange와 그대로 맞물립니다.",
      },
      {
        name: "id",
        type: "string",
        defaultValue: "useId()",
        description: "라벨·에러 연결용. 없으면 자동 생성합니다.",
      },
      {
        name: "label",
        type: "string",
        defaultValue: "—",
        description: "입력 위에 보이는 라벨.",
      },
      {
        name: "error",
        type: "string",
        defaultValue: "—",
        description:
          "외부(폼) 에러 문구. 내부 에러가 있으면 그쪽이 우선합니다.",
      },
      {
        name: "fromDate",
        type: "Date",
        defaultValue: "1900-01-01",
        description: "선택 가능한 첫 날. 달력과 타이핑 검증에 함께 쓰입니다.",
      },
      {
        name: "toDate",
        type: "Date",
        defaultValue: "2100-12-31",
        description: "선택 가능한 마지막 날.",
      },
      {
        name: "disabled",
        type: "boolean",
        defaultValue: "false",
        description: "입력과 버튼을 모두 막습니다.",
      },
      {
        name: "className",
        type: "string",
        defaultValue: "—",
        description: "바깥 wrapper에 붙습니다.",
      },
      {
        name: "ref",
        type: "Ref<HTMLInputElement>",
        defaultValue: "—",
        description: "텍스트 입력에 연결됩니다.",
      },
    ],
    screens: ["회원가입 (생년월일)"],
  },
  {
    id: "input-timepicker",
    group: "Inputs",
    name: "InputTimepicker",
    path: "shared/ui/input-timepicker",
    summary:
      "시·분(·초)을 칸마다 두 자리씩 받는 시간 입력. 값이 없으면 --로 표시합니다.",
    Stories: InputTimepickerStories,
    a11y: [
      '각 칸이 "시" · "분" · "초"로 읽히고, 라벨은 첫 칸(시)에 연결됩니다.',
      "에러 상태(aria-invalid, aria-describedby)는 wrapper가 아니라 각 칸에 걸립니다.",
      "←/→로 칸을 옮기고 ↑/↓로 값을 올리고 내립니다. Backspace는 그 칸만 00으로 되돌립니다.",
      "알려진 한계: 키 입력(keydown)을 직접 해석하므로 모바일 가상 키보드에서의 입력은 아직 확인하지 못했습니다.",
    ],
    props: [
      {
        name: "value",
        type: "Date | undefined",
        defaultValue: "필수",
        description: "시각을 담은 Date. 날짜 부분은 그대로 유지됩니다.",
      },
      {
        name: "onChange",
        type: "(date: Date | undefined) => void",
        defaultValue: "필수",
        description: "값만 넘깁니다.",
      },
      {
        name: "id",
        type: "string",
        defaultValue: "useId()",
        description: "칸마다 `{id}-hours` 식으로 파생됩니다.",
      },
      {
        name: "label",
        type: "string",
        defaultValue: "—",
        description: "입력 위에 보이는 라벨.",
      },
      {
        name: "error",
        type: "string",
        defaultValue: "—",
        description: "에러 문구.",
      },
      {
        name: "showSeconds",
        type: "boolean",
        defaultValue: "false",
        description: "초 칸을 함께 보여줍니다.",
      },
      {
        name: "disabled",
        type: "boolean",
        defaultValue: "false",
        description: "모든 칸을 막습니다.",
      },
      {
        name: "className",
        type: "string",
        defaultValue: "—",
        description: "바깥 wrapper에 붙습니다.",
      },
      {
        name: "ref",
        type: "Ref<HTMLInputElement>",
        defaultValue: "—",
        description: "첫 칸(시)에 연결됩니다.",
      },
    ],
    screens: [],
  },
  ...TEXTAREA_DOCS,
  RATING_INPUT_DOC,
  {
    id: "alignment",
    group: "조합",
    name: "나란히 놓기",
    path: "shared/ui/input/input.tsx (inputShellClassName)",
    summary:
      "세 입력이 같은 껍데기 규정을 쓰므로 한 줄에 놓아도 높이·보더·라벨 간격이 맞아야 합니다.",
    Stories: AlignmentStories,
    a11y: [
      "껍데기는 Input의 규정을 wrapper 기준 선택자(focus-within, has-[input:disabled], has-[[aria-invalid=true]])로 옮긴 것입니다.",
      "에러는 wrapper가 아니라 안쪽 input의 aria-invalid로 켭니다.",
    ],
    props: [],
    screens: [],
  },
];

const PAGES: DemoPage[] = [...DOCS, ...RECIPE_PAGES, ...PATTERN_PAGES];

export function InputDemoView() {
  return <StorybookView pages={PAGES} />;
}
