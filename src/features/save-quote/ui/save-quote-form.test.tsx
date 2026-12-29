import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import type { Quote } from "@/entities/quote";
import { APIError, apiClient } from "@/shared/api";
import { renderWithClient } from "@test/render-hook-with-client";

import { SaveQuoteForm } from "./save-quote-form";

const QUOTE: Quote = { id: 3, myBookId: 7, page: 42, content: "문장" };

const renderForm = ({
  quote,
  currentPage = 120,
}: { quote?: Quote; currentPage?: number } = {}) => {
  const onSaved = vi.fn();
  renderWithClient(
    <SaveQuoteForm
      myBook={{ id: 7, currentPage, totalPage: 300 }}
      quote={quote}
      onSaved={onSaved}
      onCancel={vi.fn()}
    />,
  );
  return onSaved;
};

const contentInput = () => screen.getByLabelText<HTMLTextAreaElement>("문장");
const pageInput = () => screen.getByLabelText<HTMLInputElement>("쪽 번호");
const saveButton = () => screen.getByRole("button", { name: "저장" });

it("읽던 쪽에서 시작하고, 앞뒤 공백을 지워 보낸다", async () => {
  const post = vi.spyOn(apiClient, "post").mockResolvedValue({});
  const onSaved = renderForm();

  expect(pageInput().value).toBe("120");
  fireEvent.change(contentInput(), { target: { value: " 문장\n둘째 줄 " } });
  fireEvent.click(saveButton());

  await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1));
  expect(post).toHaveBeenCalledWith("/api/quote", {
    myBookId: 7,
    page: 120,
    content: "문장\n둘째 줄",
  });
});

it("아직 읽지 않은 책이면 쪽을 비워 둔다", () => {
  renderForm({ currentPage: 0 });

  expect(pageInput().value).toBe("");
});

it("수정할 때는 쪽과 문장만 보낸다", async () => {
  const patch = vi.spyOn(apiClient, "patch").mockResolvedValue({});
  const onSaved = renderForm({ quote: QUOTE });

  fireEvent.change(pageInput(), { target: { value: "43" } });
  fireEvent.click(saveButton());

  await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1));
  expect(patch).toHaveBeenCalledWith("/api/quote/3", {
    page: 43,
    content: "문장",
  });
});

it("저장을 연달아 눌러도 요청은 한 번이다", async () => {
  const patch = vi
    .spyOn(apiClient, "patch")
    .mockReturnValue(new Promise(() => {}));
  renderForm({ quote: QUOTE });

  act(() => {
    const button = saveButton();
    button.click();
    button.click();
  });

  await screen.findByRole("button", { name: "저장 중…" });
  expect(patch).toHaveBeenCalledTimes(1);
});

it("저장에 실패하면 안내하고 입력값을 남긴다", async () => {
  vi.spyOn(apiClient, "patch").mockRejectedValue(APIError.network());
  const onSaved = renderForm({ quote: QUOTE });

  fireEvent.change(contentInput(), { target: { value: "고친 문장" } });
  fireEvent.click(saveButton());

  expect(await screen.findByText(/서버에 연결할 수 없습니다/)).toBeTruthy();
  expect(contentInput().value).toBe("고친 문장");
  expect(onSaved).not.toHaveBeenCalled();
});
