const PAGE_PATTERN = /^\d+$/;

interface DescribeReadingPagesInput {
  /** 폼이 들고 있는 그대로의 문자열 */
  startPage: string;
  endPage: string;
  totalPage: number | null;
}

/**
 * 쪽 칸 아래에 보일 미리보기. 저장할 수 없는 값이면 `null`이고, 그 자리는 오류 문구가 맡는다.
 *
 * "저장하면 48%"라고 쓰지 않는다. 책의 진행 쪽은 날짜가 가장 늦은 기록으로 다시 계산돼서, 지난
 * 날짜의 기록을 적거나 고칠 때는 진행률이 이 값이 되지 않는다. 그래서 이 기록이 끝난 지점만 말한다.
 */
export const describeReadingPages = ({
  startPage,
  endPage,
  totalPage,
}: DescribeReadingPagesInput): string | null => {
  const start = startPage.trim();
  const end = endPage.trim();
  if (!PAGE_PATTERN.test(start) || !PAGE_PATTERN.test(end)) return null;

  const startNumber = Number(start);
  const endNumber = Number(end);
  if (endNumber < startNumber) return null;
  if (totalPage !== null && endNumber > totalPage) return null;

  const pagesRead = `${endNumber - startNumber}쪽 읽음`;
  if (!totalPage) return pagesRead;
  if (endNumber === totalPage) return `${pagesRead} · 마지막 쪽까지 읽었어요`;

  // 반올림하면 299/300이 100%로 보여 다 읽은 것처럼 읽힌다.
  const percent = Math.floor((endNumber / totalPage) * 100);
  return `${pagesRead} · ${totalPage}쪽 중 ${percent}%까지`;
};
