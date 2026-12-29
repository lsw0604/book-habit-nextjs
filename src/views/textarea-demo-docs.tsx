"use client";

import { ImportIcon } from "lucide-react";
import { useState } from "react";

import { Button, FormTextarea, Textarea, TextareaBase } from "@/shared/ui";

import { Story, type ComponentDoc } from "./demo-storybook";

/** `input-demo-view`에 끼우는 textarea 계열 문서. 예시 문장은 저작권이 끝난 이상의 글이다. */

const QUOTE = "육신이 흐느적흐느적하도록 피로했을 때만 정신이 은화처럼 맑소.";
const NOTE =
  "주인공은 아무것도 하지 않는 것처럼 보이지만, 문장은 쉬지 않고 움직인다.";

function TextareaStories() {
  return (
    <>
      <Story name="기본">
        <Textarea aria-label="기본 긴 글" placeholder="무엇이 남았나요?" />
      </Story>
      <Story name="내가 쓴 글 (default)">
        <Textarea aria-label="내가 쓴 글" defaultValue={NOTE} />
      </Story>
      <Story name="옮겨 적은 문장 (quote)">
        <Textarea
          variant="quote"
          aria-label="옮겨 적은 문장"
          defaultValue={QUOTE}
        />
      </Story>
      <Story name="에러 (aria-invalid)">
        <Textarea aria-label="에러 긴 글" aria-invalid />
      </Story>
      <Story name="비활성">
        <Textarea aria-label="비활성 긴 글" disabled defaultValue={NOTE} />
      </Story>
    </>
  );
}

/** 상한을 짧게 잡아 몇 자만 더 쓰면 다음 상태가 보이게 한다. */
function LimitStory({ name, initial }: { name: string; initial: string }) {
  const [value, setValue] = useState(initial);

  return (
    <Story name={name}>
      <TextareaBase
        aria-label={name}
        limit={40}
        value={value}
        onChange={(event) => setValue(event.target.value)}
      />
    </Story>
  );
}

function FooterSlotStory() {
  const [value, setValue] = useState(NOTE);

  return (
    <Story name="안쪽 버튼 (footerSlot)">
      <TextareaBase
        aria-label="안쪽 버튼이 있는 긴 글"
        limit={500}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        footerSlot={
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="-my-1.5 -ml-3 pointer-coarse:-my-2.5"
            onClick={() => setValue((text) => `${text.trimEnd()}\n"${QUOTE}"`)}
          >
            <ImportIcon />
            가져오기
          </Button>
        }
      />
    </Story>
  );
}

function TextareaBaseStories() {
  return (
    <>
      <LimitStory name="여유 있음" initial="날자. 날자. 날자." />
      <LimitStory
        name="얼마 안 남음 (90%부터)"
        initial="육신이 흐느적흐느적하도록 피로했을 때만 정신이 은화처럼 맑소. 정말로"
      />
      <LimitStory
        name="넘침 (자르지 않음)"
        initial={`박제가 되어버린 천재를 아시오? ${QUOTE}`}
      />
      <FooterSlotStory />
      <Story name="비활성">
        <TextareaBase
          aria-label="비활성 긴 글과 글자 수"
          limit={500}
          value={NOTE}
          disabled
          readOnly
        />
      </Story>
    </>
  );
}

function FormTextareaStories() {
  const [quote, setQuote] = useState(QUOTE);
  const [note, setNote] = useState("");

  return (
    <>
      <Story name="인용구">
        <FormTextarea
          id="demo-form-textarea-quote"
          label="문장"
          variant="quote"
          limit={1000}
          value={quote}
          onChange={(event) => setQuote(event.target.value)}
        />
      </Story>
      <Story name="설명과 오류">
        <FormTextarea
          id="demo-form-textarea-note"
          label="한 문장"
          hint="이 책을 한 문장으로 줄이면?"
          limit={200}
          error={note.trim() ? undefined : "한 칸 이상 적어주세요."}
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />
      </Story>
    </>
  );
}

const VARIANT_PROP = {
  name: "variant",
  type: '"default" | "quote"',
  defaultValue: '"default"',
  description:
    "글씨 모양. 내가 쓴 글은 default, 책에서 옮긴 문장은 quote입니다. 상세에서 보이는 글씨와 같습니다.",
};

export const TEXTAREA_DOCS: ComponentDoc[] = [
  {
    id: "textarea",
    group: "Inputs",
    name: "Textarea",
    path: "shared/ui/textarea/textarea.tsx",
    summary:
      "상태 없는 긴 글 입력 프리미티브. 세 줄에서 시작해 열 줄까지 내용만큼 늘어나고, 그 뒤로는 안에서 스크롤합니다.",
    Stories: TextareaStories,
    a11y: [
      "라벨을 포함하지 않습니다. 호출부가 <label htmlFor>로 연결하거나 aria-label을 줘야 합니다.",
      "에러는 aria-invalid로 켭니다. 문구는 따로 그려야 합니다.",
      "글씨가 16px 이상이라 iOS Safari가 화면을 확대하지 않습니다.",
    ],
    props: [
      VARIANT_PROP,
      {
        name: "...props",
        type: 'ComponentProps<"textarea">',
        defaultValue: "—",
        description: "네이티브 textarea 속성을 그대로 받습니다.",
      },
    ],
    screens: [],
  },
  {
    id: "textarea-base",
    group: "Inputs",
    name: "TextareaBase",
    path: "shared/ui/textarea/textarea-base.tsx",
    summary:
      "글과 버튼, 남은 글자 수를 한 테두리에 담습니다. 넘치게 붙여넣어도 자르지 않고 얼마나 줄일지 알립니다.",
    Stories: TextareaBaseStories,
    a11y: [
      "글자 수는 aria-describedby로 칸과 이어집니다. 호출부가 준 설명도 함께 남습니다.",
      "글자마다 읽지 않고, 한도에 가까워지거나 넘는 순간에만 한 번 읽어 줍니다.",
      "넘치면 aria-invalid가 켜집니다.",
      "아래 빈 곳을 누르면 글로 포커스가 갑니다.",
    ],
    props: [
      {
        name: "value",
        type: "string",
        defaultValue: "필수",
        description: "글자 수를 세려고 제어 방식으로만 씁니다.",
      },
      {
        name: "limit",
        type: "number",
        defaultValue: "—",
        description:
          "글자 수 상한. 앞뒤 공백은 저장할 때 떼어 내므로 세지 않습니다. 없으면 글자 수를 보이지 않습니다.",
      },
      {
        name: "footerSlot",
        type: "ReactNode",
        defaultValue: "—",
        description: "글 아래 왼쪽 자리. 이 칸에 무언가를 하는 버튼을 둡니다.",
      },
      VARIANT_PROP,
      {
        name: "className / textareaClassName",
        type: "string",
        defaultValue: "—",
        description: "바깥 껍데기 / textarea 자체에 붙습니다.",
      },
    ],
    propsNote:
      "네이티브 maxLength는 받지 않습니다. 붙여넣은 글을 말없이 자르기 때문입니다.",
    screens: [],
  },
  {
    id: "form-textarea",
    group: "Inputs",
    name: "FormTextarea",
    path: "shared/ui/form-textarea.tsx",
    summary: "TextareaBase에 라벨, 설명, 오류 문구를 붙인 폼용 입력입니다.",
    Stories: FormTextareaStories,
    a11y: [
      "설명과 오류가 aria-describedby로 칸과 이어집니다.",
      "글자 수가 넘친 동안에는 칸 안의 안내가 더 구체적이라 폼 오류를 겹쳐 보이지 않습니다.",
    ],
    props: [
      {
        name: "id",
        type: "string",
        defaultValue: "필수",
        description: "라벨, 설명, 오류를 칸과 잇습니다.",
      },
      {
        name: "label",
        type: "string",
        defaultValue: "필수",
        description: "입력 위에 보이는 라벨.",
      },
      {
        name: "hint",
        type: "string",
        defaultValue: "—",
        description: "무엇을 쓰는 칸인지. 라벨 아래에 놓입니다.",
      },
      {
        name: "error",
        type: "string",
        defaultValue: "—",
        description: "폼 검증 오류.",
      },
      {
        name: "...props",
        type: "TextareaBase의 props",
        defaultValue: "—",
        description: "limit, footerSlot, variant 등을 그대로 넘깁니다.",
      },
    ],
    screens: ["독서 기록 창", "인용구 창", "독서 노트"],
  },
];
