import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { Textarea } from "./textarea";

const noop = () => {};
const field = () => screen.getByRole("textbox", { name: "문장" });

it("상한을 주지 않으면 글자 수를 보이지 않는다", () => {
  render(<Textarea aria-label="문장" value="글" onChange={noop} />);

  expect(screen.queryByText(/글자 수/)).toBeNull();
  expect(field().getAttribute("aria-describedby")).toBeNull();
});

it("호출부가 이은 설명을 지우지 않고 글자 수를 더한다", () => {
  render(
    <>
      <p id="outer-hint">옮겨 적어요</p>
      <Textarea
        aria-label="문장"
        aria-describedby="outer-hint"
        limit={10}
        value="글"
        onChange={noop}
      />
    </>,
  );

  const ids = field().getAttribute("aria-describedby")?.split(" ") ?? [];
  expect(ids.map((id) => document.getElementById(id)?.textContent)).toEqual([
    "옮겨 적어요",
    "글자 수 1 / 10",
  ]);
});

it("아래 빈 곳을 눌러도 이어 쓸 수 있고, 안쪽 버튼은 제 일을 한다", () => {
  const onImport = vi.fn();
  render(
    <Textarea
      aria-label="문장"
      limit={10}
      value=""
      onChange={noop}
      footerSlot={<button onClick={onImport}>가져오기</button>}
    />,
  );

  const button = screen.getByRole("button", { name: "가져오기" });
  fireEvent.pointerDown(button);
  expect(document.activeElement).not.toBe(field());
  fireEvent.click(button);
  expect(onImport).toHaveBeenCalledOnce();

  fireEvent.pointerDown(screen.getByText("0 / 10"));
  expect(document.activeElement).toBe(field());
});

it("비활성이면 아래를 눌러도 포커스하지 않는다", () => {
  render(
    <Textarea aria-label="문장" limit={10} value="" disabled onChange={noop} />,
  );

  fireEvent.pointerDown(screen.getByText("0 / 10"));

  expect(document.activeElement).not.toBe(field());
});

it("글자 수와 버튼이 없으면 아래 줄을 만들지 않고, 값을 맡기지 않아도 쓸 수 있다", () => {
  const { container } = render(
    <Textarea aria-label="문장" defaultValue="처음 글" />,
  );

  fireEvent.change(field(), { target: { value: "고친 글" } });

  expect((field() as HTMLTextAreaElement).value).toBe("고친 글");
  expect(container.querySelector("[data-slot=textarea-footer]")).toBeNull();
});

it("넘치게 붙여넣어도 자르지 않고 오류로 알린다", () => {
  render(
    <Textarea aria-label="문장" limit={3} value="다섯 글자" onChange={noop} />,
  );

  expect((field() as HTMLTextAreaElement).value).toBe("다섯 글자");
  expect(field().getAttribute("aria-invalid")).toBe("true");
  expect(screen.getByText("2자를 줄여주세요")).toBeTruthy();
});
