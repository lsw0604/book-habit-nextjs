import { act, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { expect, it, vi } from "vitest";

import { RatingInput, type RatingInputHandle } from "./rating-input";

const star = (count: number) =>
  screen.getByRole("radio", { name: new RegExp(`^별 ${count}개`) });

it("누른 별의 개수를 알리고, 이미 고른 별은 다시 알리지 않는다", () => {
  const onChange = vi.fn();
  render(
    <RatingInput
      aria-label="내 별점"
      prompt="어땠나요?"
      value={3}
      onChange={onChange}
    />,
  );

  expect(star(3).getAttribute("aria-checked")).toBe("true");
  fireEvent.click(star(3));
  fireEvent.click(star(5));

  expect(onChange.mock.calls).toEqual([[5]]);
});

it("화살표로는 미리 보기만 하고, 누를 때 정한다", () => {
  const onChange = vi.fn();
  render(
    <RatingInput
      aria-label="내 별점"
      prompt="어땠나요?"
      value={0}
      onChange={onChange}
    />,
  );

  star(1).focus();
  fireEvent.keyDown(star(1), { key: "ArrowRight" });
  fireEvent.keyDown(star(2), { key: "ArrowRight" });
  fireEvent.keyDown(star(3), { key: "ArrowRight" });

  expect(document.activeElement).toBe(star(4));
  expect(screen.getByText("좋았어요")).toBeTruthy();
  expect(onChange).not.toHaveBeenCalled();

  fireEvent.click(star(4));
  expect(onChange.mock.calls).toEqual([[4]]);
});

it("양 끝에서는 반대쪽으로 넘어가지 않는다", () => {
  render(
    <RatingInput
      aria-label="내 별점"
      prompt="어땠나요?"
      value={5}
      onChange={() => {}}
    />,
  );

  star(5).focus();
  fireEvent.keyDown(star(5), { key: "ArrowRight" });
  expect(document.activeElement).toBe(star(5));

  fireEvent.keyDown(star(5), { key: "Home" });
  fireEvent.keyDown(star(1), { key: "ArrowLeft" });
  expect(document.activeElement).toBe(star(1));
});

it("매기기 전에는 물어보고, 매기면 그 자리에 뜻을 보인다", () => {
  const props = {
    "aria-label": "내 별점",
    prompt: "이 책은 어땠나요?",
    onChange: () => {},
  };
  const { rerender } = render(<RatingInput {...props} value={0} />);
  expect(screen.getByText("이 책은 어땠나요?")).toBeTruthy();

  rerender(<RatingInput {...props} value={4} />);
  expect(screen.queryByText("이 책은 어땠나요?")).toBeNull();
  expect(screen.getByText("좋았어요")).toBeTruthy();
});

it("매긴 별점만 지울 수 있고, 지우면 포커스가 별로 돌아온다", () => {
  const onChange = vi.fn();
  const { rerender } = render(
    <RatingInput
      aria-label="내 별점"
      prompt="어땠나요?"
      value={0}
      onChange={onChange}
    />,
  );
  expect(screen.queryByRole("button", { name: "별점 지우기" })).toBeNull();

  rerender(
    <RatingInput
      aria-label="내 별점"
      prompt="어땠나요?"
      value={4}
      onChange={onChange}
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: "별점 지우기" }));

  expect(onChange.mock.calls).toEqual([[0]]);
  expect(document.activeElement).toBe(star(1));
});

it("막힌 동안에는 고르거나 지울 수 없지만 포커스는 잃지 않는다", () => {
  const onChange = vi.fn();
  render(
    <RatingInput
      aria-label="내 별점"
      prompt="어땠나요?"
      value={4}
      disabled
      onChange={onChange}
    />,
  );

  star(2).focus();
  fireEvent.click(star(2));
  fireEvent.click(screen.getByRole("button", { name: "별점 지우기" }));

  expect(onChange).not.toHaveBeenCalled();
  expect(document.activeElement).toBe(star(2));
});

it("바깥에서 포커스를 주면 고른 별로, 매기기 전이면 첫 별로 간다", () => {
  const ref = createRef<RatingInputHandle>();
  const props = {
    ref,
    "aria-label": "내 별점",
    prompt: "어땠나요?",
    onChange: () => {},
  };
  const { rerender } = render(<RatingInput {...props} value={0} />);
  act(() => ref.current?.focus());
  expect(document.activeElement).toBe(star(1));

  rerender(<RatingInput {...props} value={4} />);
  act(() => ref.current?.focus());
  expect(document.activeElement).toBe(star(4));

  act(() => ref.current?.focus(2));
  expect(document.activeElement).toBe(star(2));
});

it("마우스 아래에 별이 생긴 것만으로는 미리 보이지 않고, 움직이면 보인다", () => {
  render(
    <RatingInput
      aria-label="내 별점"
      prompt="어땠나요?"
      value={0}
      onChange={() => {}}
    />,
  );
  fireEvent.pointerEnter(star(2), { pointerType: "mouse" });
  expect(screen.getByText("어땠나요?")).toBeTruthy();

  fireEvent.pointerMove(star(2), { pointerType: "mouse" });
  expect(screen.getByText("아쉬웠어요")).toBeTruthy();
});
