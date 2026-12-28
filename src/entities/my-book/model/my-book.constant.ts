import { BookCheck, BookmarkPlus, BookOpen, type LucideIcon } from "lucide-react";

import { MY_BOOK_STATUS, type MyBookStatus } from "./my-book.model";

/**
 * 상태 선택 버튼 3종의 표시 정보.
 *
 * `features/add-my-book`과 `features/update-my-book`이 **같은 3버튼 그리드**를
 * 쓴다 — 담기 전과 담은 뒤가 같은 자리에서 교체되므로 골격이 어긋나면 레이아웃이
 * 튄다. 두 feature가 각자 들고 있으면 라벨·아이콘이 갈라지므로
 * `docs/architecture.md` 골든룰 3(공유가 필요하면 하향 이관)에 따라 여기 둔다.
 *
 * `MyBookStatusBadge`의 프리셋과 합치지 않은 이유는 용도가 다르기 때문이다.
 * 배지는 표지 위에 얹히는 표시라 짧은 명사("완독")를 쓰고, 버튼은 누르는 자리라
 * 사용자에게 말을 거는 서술형("읽었어요")을 쓴다.
 */
export const MY_BOOK_STATUS_OPTIONS: {
  status: MyBookStatus;
  icon: LucideIcon;
  label: string;
}[] = [
  {
    status: MY_BOOK_STATUS.WANT_TO_READ,
    icon: BookmarkPlus,
    label: "읽고 싶어요",
  },
  { status: MY_BOOK_STATUS.CURRENTLY_READING, icon: BookOpen, label: "읽는 중" },
  { status: MY_BOOK_STATUS.READ, icon: BookCheck, label: "읽었어요" },
];
