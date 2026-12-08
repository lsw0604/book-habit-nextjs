import * as isbn3 from "isbn3";

import { formatDate } from "@/shared/lib";

import type { BookIdentifier } from "../model";

export const formatPubDate = (pubDate: string | null): string =>
  pubDate ? formatDate(pubDate, "medium") : "알 수 없음";

export const formatTotalPage = (page: number | null): string =>
  page ? `${page}쪽` : "알 수 없음";

/**
 * EAN-13 체크디지트 검증. ISBN-13(978·979)과 ISSN 바코드(977)가 같은 규칙을 쓴다.
 *
 * 홀수 자리에 1, 짝수 자리에 3을 곱해 더한 뒤 10의 보수가 마지막 자리와 같아야 한다.
 */
const isValidEan13 = (digits: string): boolean => {
  if (!/^\d{13}$/.test(digits)) return false;

  const sum = digits
    .slice(0, 12)
    .split("")
    .reduce(
      (acc, digit, index) => acc + Number(digit) * (index % 2 === 0 ? 1 : 3),
      0,
    );

  return (10 - (sum % 10)) % 10 === Number(digits[12]);
};

/**
 * 원본 식별자 문자열을 13자리 하나로 좁히고 종류까지 함께 돌려준다.
 *
 * 카카오는 `"8937460777 9788937460777"`처럼 ISBN-10과 ISBN-13을 공백으로 붙여 준다.
 * 13자리로 통일하는 이유는 그것이 상위집합이기 때문이다 — ISBN-10은 언제나 13으로
 * 변환되지만, `979`로 시작하는 ISBN-13에는 대응하는 ISBN-10이 없다. 상세 조회 URL과
 * BE의 CREATE or FIND가 이 값을 키로 쓰므로 표현이 갈리면 같은 책이 둘로 쪼개진다.
 *
 * **ISSN은 ISBN이 아니다.** 정본은 8자리이고 `977…` 13자리는 바코드(EAN-13) 표현일
 * 뿐이라 `isbn3`가 파싱하지 못한다. 그래서 체크디지트를 직접 검증하고, 종류를 `type`에
 * 남겨 호출부가 "잡지라서 상세가 없다"와 "식별자를 못 읽었다"를 구분할 수 있게 한다.
 *
 * ## 탐색 순서를 바꾸면 안 된다
 *
 * `ISBN-10 → 13` 변환은 **언제나 `978`을 붙인다.** 그런데 `979-11-…`(한국 출판사에
 * 흔하다)은 ISBN-10이 아예 존재하지 않는 그룹이라, 카카오는 그런 책에도 앞 3자리를
 * 떼고 체크디지트를 재계산한 **가짜 ISBN-10**을 함께 준다.
 *
 * ```
 * "1186179511 9791186179512"
 *   → 앞쪽을 먼저 변환하면 9781186179513  (존재하지 않는 책)
 *   → 뒤쪽 원본 13자리가 정답  9791186179512
 * ```
 *
 * 두 값 다 체크디지트는 유효해서 검증으로는 못 거른다. **원본이 이미 13자리인 것을
 * 최우선으로 집는 순서**만이 이걸 막는다.
 */
export const normalizeIdentifier = (
  raw: string | null | undefined,
): BookIdentifier | null => {
  if (!raw) return null;

  const parts = raw.trim().split(/\s+/);

  // 1) 원본이 이미 ISBN-13이면 최우선. 변환을 거치지 않으므로 접두사가 보존된다.
  for (const part of parts) {
    const parsed = isbn3.parse(part);
    if (parsed?.isValid && parsed.isIsbn13) {
      return { value: parsed.isbn13, type: "ISBN" };
    }
  }

  // 2) ISSN 바코드. ISBN-10 변환보다 먼저 걸러야 977 코드가 엉뚱하게 처리되지 않는다.
  //    형식만 보고 통과시키면 깨진 코드가 URL과 BE 조회까지 흘러가 404로 끝난다.
  for (const part of parts) {
    const digits = part.replace(/\D/g, "");
    if (digits.startsWith("977") && isValidEan13(digits)) {
      return { value: digits, type: "ISSN" };
    }
  }

  // 3) 마지막 수단. 원본에 13자리가 아예 없을 때만 ISBN-10을 변환한다.
  for (const part of parts) {
    const parsed = isbn3.parse(part);
    if (parsed?.isValid) return { value: parsed.isbn13, type: "ISBN" };
  }

  return null;
};

/**
 * 이름을 전부 나열한다. 상세 화면처럼 공간이 있는 자리용. 빈 배열이면 `null` —
 * "미상" 같은 대체 문구는 호출부가 정한다. "저자가 없다"(데이터 누락)와 "역자가
 * 없다"(번역서가 아님)는 뜻이 달라 여기서 한 문구로 못 정한다.
 */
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
