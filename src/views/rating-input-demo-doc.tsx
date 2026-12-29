"use client";

import { useState } from "react";

import { RatingInput } from "@/shared/ui";

import { Story, type ComponentDoc } from "./demo-storybook";

/** `input-demo-view`에 끼우는 별점 문서. */

function RatingStory({ name, initial }: { name: string; initial: number }) {
  const [value, setValue] = useState(initial);

  return (
    <Story name={name} value={String(value)}>
      <RatingInput
        aria-label={name}
        prompt="이 책은 어땠나요?"
        value={value}
        onChange={setValue}
      />
    </Story>
  );
}

function RatingInputStories() {
  return (
    <>
      <RatingStory name="아직 매기지 않음" initial={0} />
      <RatingStory name="매김" initial={4} />
      <Story name="저장하는 동안">
        <RatingInput
          aria-label="저장하는 동안"
          prompt="이 책은 어땠나요?"
          value={3}
          disabled
          onChange={() => {}}
        />
      </Story>
    </>
  );
}

export const RATING_INPUT_DOC: ComponentDoc = {
  id: "rating-input",
  group: "Inputs",
  name: "RatingInput",
  path: "shared/ui/rating-input.tsx",
  summary: "별 1~5개를 고르는 입력. 고르는 즉시 저장하는 화면에서 씁니다.",
  Stories: RatingInputStories,
  a11y: [
    "라디오 묶음(radiogroup)입니다. Tab은 고른 별 하나에만 멈춥니다.",
    "화살표와 Home·End는 미리 보이기만 하고, Enter나 Space로 정합니다. 옮길 때마다 저장하지 않기 위해서입니다.",
    "막힌 동안에는 aria-disabled를 써서 포커스를 잃지 않습니다.",
    "별마다 개수와 뜻을 함께 읽어 줍니다.",
  ],
  props: [
    {
      name: "aria-label",
      type: "string",
      defaultValue: "필수",
      description: "무엇의 별점인지.",
    },
    {
      name: "value",
      type: "number",
      defaultValue: "필수",
      description: "0~5. 0은 아직 매기지 않음입니다.",
    },
    {
      name: "prompt",
      type: "string",
      defaultValue: "필수",
      description: "매기기 전에 별 옆에서 묻는 말. 매기면 별의 뜻이 옵니다.",
    },
    {
      name: "onChange",
      type: "(value: number) => void",
      defaultValue: "필수",
      description: "값이 달라질 때만 부릅니다. 지우면 0입니다.",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "저장하는 동안 막습니다.",
    },
    {
      name: "ref",
      type: "Ref<RatingInputHandle>",
      defaultValue: "—",
      description:
        "focus()로 고른 별에, focus(3)으로 세 번째 별에 포커스를 줍니다.",
    },
  ],
  screens: ['서재 상세 (다 읽은 책, 다시 읽는 책, "다 읽었어요"를 누른 책)'],
};
