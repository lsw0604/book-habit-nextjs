import { formatDate } from "@/shared/lib";

/*
 * 렌더 시점 전용: 뷰모델의 도메인 값을 사람이 읽을 문자열로 바꾼다. 호출하는 쪽은
 * `ui/`다(mapper는 이 파일을 쓰지 않는다).
 *
 * 값이 없으면 대체 문구 없이 `null`을 돌려준다. "정보 없음"을 쓸지, 줄을 뺄지는
 * 자리마다 달라서 호출부가 정한다. 이름 목록도 같다 — "저자가 없다"(데이터 누락)와
 * "역자가 없다"(번역서가 아님)는 뜻이 달라 "미상" 같은 문구를 여기서 못 정한다.
 */

/** `YYYY-MM-DD` → `2024년 3월 1일`. */
export const formatPubDate = (pubDate: string | null): string | null =>
  pubDate ? formatDate(pubDate, "medium") : null;

/**
 * `320` → `320쪽`. 0도 "모름"으로 본다 — 0쪽짜리 책은 없고, 서재 진행률
 * 계산(`entities/my-book`의 `toProgress`)도 같은 판단을 한다.
 */
export const formatTotalPage = (totalPage: number | null): string | null =>
  totalPage ? `${totalPage}쪽` : null;

/** 이름을 전부 나열한다. 상세 화면처럼 공간이 있는 자리용. 빈 배열이면 `null`. */
export const formatNames = (names: string[]): string | null =>
  names.length > 0 ? names.join(", ") : null;

/**
 * 한 줄에 들어가야 하는 자리(리스트 로우·카드)용. 빈 배열이면 `null`.
 *
 * **2명까지는 축약하지 않는다.** `"김영하 외 1명"`과 `"김영하, 김훈"`은 길이가
 * 같은데 후자가 이름을 하나 더 준다. 축약이 이득을 내는 건 3명부터다.
 *
 * `shared`가 아니라 여기 있는 이유: 로직에 책 어휘는 없지만 쓰는 곳이 이 슬라이스
 * 뿐이고, 축약 기준도 검색 결과 한 줄 폭에 맞춘 판단이다. 다른 슬라이스가 같은
 * 정책을 필요로 하면 그때 `shared/lib`로 내린다(골든룰 3).
 */
export const formatNamesShort = (names: string[]): string | null => {
  if (names.length === 0) return null;
  if (names.length <= 2) return names.join(", ");
  return `${names[0]} 외 ${names.length - 1}명`;
};
