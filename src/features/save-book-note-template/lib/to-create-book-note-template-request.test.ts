import { expect, it } from "vitest";

import { toCreateBookNoteTemplateRequest } from "./to-create-book-note-template-request";

it("화면 순서대로 보내고, 서버가 만드는 key는 넣지 않는다", () => {
  expect(
    toCreateBookNoteTemplateRequest({
      name: "소설 노트",
      sections: [
        { sectionKey: null, label: "장면", prompt: "" },
        { sectionKey: null, label: "인물", prompt: "누구인가요?" },
      ],
    }),
  ).toStrictEqual({
    name: "소설 노트",
    sections: [
      { label: "장면", prompt: "" },
      { label: "인물", prompt: "누구인가요?" },
    ],
  });
});
