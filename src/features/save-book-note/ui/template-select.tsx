"use client";

import type { BookNoteTemplateId } from "@/entities/book-note";
import {
  Label,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui";

import type { BookNoteTemplateOption } from "../model";

interface TemplateSelectProps {
  id: string;
  value: BookNoteTemplateId;
  options: readonly BookNoteTemplateOption[];
  disabled: boolean;
  onChange: (value: BookNoteTemplateId) => void;
}

const describeOption = ({ name, deleted }: BookNoteTemplateOption) =>
  deleted ? `${name} (삭제함)` : name;

/** 기록법 고르기. 묶음이 필요해 `FormSelect` 대신 부품을 조립한다. */
export function TemplateSelect({
  id,
  value,
  options,
  disabled,
  onChange,
}: TemplateSelectProps) {
  const isCustom = ({ template }: BookNoteTemplateOption) =>
    template === "CUSTOM";
  const custom = options.filter(isCustom);
  const builtIn = options.filter((option) => !isCustom(option));

  const renderItems = (items: BookNoteTemplateOption[]) =>
    items.map((option) => (
      <SelectItem key={option.id} value={option.id}>
        {describeOption(option)}
      </SelectItem>
    ));

  return (
    // `space-y`를 쓰면 Select가 뒤에 두는 숨은 input 때문에 아래에 빈 여백이 생겨, 옆의
    // 메뉴 버튼이 어긋난다.
    <div className="flex w-full min-w-0 flex-col gap-2">
      <Label htmlFor={id}>기록법</Label>
      <Select
        value={value}
        onValueChange={(next) => next !== null && onChange(next)}
        items={options.map((option) => ({
          value: option.id,
          label: describeOption(option),
        }))}
        disabled={disabled}
      >
        <SelectTrigger id={id} className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {custom.length > 0 ? (
            <>
              <SelectGroup>
                <SelectLabel>내 기록법</SelectLabel>
                {renderItems(custom)}
              </SelectGroup>
              <SelectGroup>
                <SelectLabel>기본 기록법</SelectLabel>
                {renderItems(builtIn)}
              </SelectGroup>
            </>
          ) : (
            renderItems(builtIn)
          )}
        </SelectContent>
      </Select>
    </div>
  );
}
