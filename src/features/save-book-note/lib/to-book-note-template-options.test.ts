import { describe, expect, it } from "vitest";

import type {
  BookNote,
  BookNoteSection,
  BookNoteTemplate,
  CustomBookNoteTemplate,
} from "@/entities/book-note";

import { toBookNoteTemplateOptions } from "./to-book-note-template-options";

const section = (key: string) => ({
  key,
  label: key,
  prompt: "",
  placeholder: "",
  maxLength: 1000,
});

const written = (
  key: string,
  content: string,
  removed = false,
): BookNoteSection => ({ ...section(key), content, removed });

const BUILT_IN: BookNoteTemplate[] = [
  {
    template: "KWL",
    name: "KWL",
    description: "",
    recommended: false,
    sections: [section("know")],
  },
  {
    template: "FREE",
    name: "자유 노트",
    description: "",
    recommended: true,
    sections: [section("body")],
  },
];

const custom = (id: number, ...keys: string[]): CustomBookNoteTemplate => ({
  id,
  name: `기록법 ${id}`,
  description: "",
  sections: keys.map(section),
});

const noteOf = (id: number, sections: BookNoteSection[]): BookNote => ({
  myBookId: 7,
  template: "CUSTOM",
  customTemplate: { id, name: `기록법 ${id}`, deleted: false },
  sections,
  updatedAt: new Date(2026, 0, 3),
});

const summarize = (options: ReturnType<typeof toBookNoteTemplateOptions>) =>
  options.map(({ id, deleted, sections }) => [
    id,
    deleted,
    sections.map(({ key, removed }) => (removed ? `${key}(뺌)` : key)).join(),
  ]);

describe("toBookNoteTemplateOptions", () => {
  it("내 기록법, 기본 기록법 순이고 각각 받은 순서를 지킨다", () => {
    const options = toBookNoteTemplateOptions({
      builtIn: BUILT_IN,
      custom: [custom(13, "c_x"), custom(12, "c_a")],
      note: null,
    });

    expect(summarize(options)).toEqual([
      ["CUSTOM:13", false, "c_x"],
      ["CUSTOM:12", false, "c_a"],
      ["KWL", false, "know"],
      ["FREE", false, "body"],
    ]);
    expect(options[1]).toMatchObject({
      template: "CUSTOM",
      customTemplateId: 12,
      recommended: false,
    });
    expect(options[3]).toMatchObject({
      template: "FREE",
      customTemplateId: null,
      recommended: true,
    });
  });

  it("목록에 없지만 노트에 글이 있는 칸은 뺀 칸으로 맨 뒤에 붙인다", () => {
    const toOptions = (content: string) =>
      toBookNoteTemplateOptions({
        builtIn: [],
        custom: [custom(12, "c_a"), custom(13, "c_x")],
        // 기록법을 막 고쳐 노트를 아직 다시 못 받았으면 `removed`가 `false`인 채다.
        note: noteOf(12, [written("c_b", content), written("c_a", "글")]),
      });

    expect(summarize(toOptions("쓴 글"))).toEqual([
      ["CUSTOM:12", false, "c_a,c_b(뺌)"],
      ["CUSTOM:13", false, "c_x"],
    ]);
    expect(summarize(toOptions(""))[0]).toEqual(["CUSTOM:12", false, "c_a"]);
  });

  it("노트의 기록법이 목록에 없으면 노트의 칸으로 지운 기록법을 만든다", () => {
    const options = toBookNoteTemplateOptions({
      builtIn: BUILT_IN,
      custom: [custom(13, "c_x")],
      note: noteOf(12, [written("c_a", ""), written("c_b", "글", true)]),
    });

    expect(summarize(options).slice(0, 2)).toEqual([
      ["CUSTOM:13", false, "c_x"],
      ["CUSTOM:12", true, "c_a,c_b(뺌)"],
    ]);
  });
});
