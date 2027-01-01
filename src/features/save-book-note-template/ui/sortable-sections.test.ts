import { describe, expect, it } from "vitest";

import { stayInList } from "./sortable-sections";

const rect = (top: number, bottom: number) => ({
  top,
  bottom,
  left: 0,
  right: 300,
  width: 300,
  height: bottom - top,
});

/** 100에서 700까지인 목록에서 300에 놓인 칸을 `y`만큼 끈다. */
const drag = (y: number) =>
  stayInList({
    transform: { x: 40, y, scaleX: 1, scaleY: 1 },
    draggingNodeRect: rect(300, 400),
    containerNodeRect: rect(100, 700),
  } as Parameters<typeof stayInList>[0]);

// 목록 밖으로 나가면 페이지가 늘어나 자동 스크롤이 끝없이 이어진다.
describe("stayInList", () => {
  it.each([
    [50, 50],
    [-200, -200],
    [-201, -200],
    [300, 300],
    [5000, 300],
  ])("%i만큼 끌면 %i만큼, 위아래로만 움직인다", (y, expected) => {
    expect(drag(y)).toMatchObject({ x: 0, y: expected });
  });
});
