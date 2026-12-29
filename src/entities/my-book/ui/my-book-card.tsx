import { StarIcon } from "lucide-react";

import { Progress, Thumbnail } from "@/shared/ui";

import type { MyBookSummary } from "../model";
import { MyBookStatusBadge } from "./my-book-status-badge";

interface MyBookCardProps {
  myBook: MyBookSummary;
}

/**
 * 서재 그리드의 한 칸. 검색은 제목으로 **찾는** 화면이라 줄로 보이고, 서재는 내 책을
 * **둘러보는** 화면이라 표지를 앞세운다. 표지를 가리지 않게 상태와 평점은 아래에 둔다.
 */
export function MyBookCard({ myBook }: MyBookCardProps) {
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="aspect-5/7 w-full">
        <Thumbnail
          src={myBook.thumbnail}
          alt={`${myBook.title} 표지`}
          sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 200px"
        />
      </div>

      <div className="flex min-w-0 flex-col gap-1">
        <h3 className="line-clamp-2 text-[0.9375rem] leading-normal font-semibold text-title">
          {myBook.title}
        </h3>
        <div className="flex flex-wrap items-center gap-x-3">
          <MyBookStatusBadge status={myBook.status} />
          {/* 0은 "미평가"라 별을 띄우지 않는다. */}
          {myBook.rating > 0 ? <MyBookRating value={myBook.rating} /> : null}
        </div>

        {/*
         * 총 쪽수를 모르면 바를 뺀다. 빈 바는 "0% 읽음"으로 읽힌다. 칸이 좁아 수치는
         * 적지 않고 `aria-valuenow`에만 싣는다.
         */}
        {myBook.progress !== null ? (
          <Progress
            value={myBook.progress}
            label={`${myBook.title} 읽기 진행률`}
            className="mt-1"
          />
        ) : null}
      </div>
    </div>
  );
}

/** 별은 줄마다 반복되므로 로즈가 아니라 잉크색으로 채운다. */
function MyBookRating({ value }: { value: number }) {
  return (
    <span className="flex shrink-0 items-center gap-1 text-[0.8125rem] leading-normal text-foreground tabular-nums">
      <StarIcon
        size={12}
        strokeWidth={2}
        className="fill-current"
        aria-hidden
      />
      {value.toFixed(1)}
      <span className="sr-only">점 (5점 만점)</span>
    </span>
  );
}
