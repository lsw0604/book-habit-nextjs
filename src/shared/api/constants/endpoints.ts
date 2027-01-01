/**
 * BE 엔드포인트 경로. 명세(`docs/contracts/openapi.json`)의 **26개 경로** 중
 * 25개와 1:1로 맞춘다 — 카카오 콜백(`/api/auth/kakao/callback`)만
 * 빠진다(카카오↔BE 사이에서만 오가고 FE 코드가 참조하지 않는다).
 *
 * 명세에 없는 부수 효과와 오류 조건은 `docs/api-spec.md`가 정리해 뒀다.
 *
 * 식별자가 들어가는 경로는 함수로 둔다.
 */
export const API_ENDPOINTS = {
  AUTH: {
    SIGNUP: "/api/auth/signup",
    LOGIN: "/api/auth/login",
    /** 백엔드가 인가·콜백을 전부 소유한다. FE는 이 경로로 <a> 링크만 건다. */
    KAKAO_AUTHORIZE: "/api/auth/kakao",
    REFRESH: "/api/auth/refresh",
    ME: "/api/auth/me",
    LOGOUT: "/api/auth/logout",
  },
  /**
   * "내 계정"만 다룬다. 가입은 `AUTH.SIGNUP`이 소유하고(세션 쿠키까지 발급),
   * 유저 목록 엔드포인트는 BE에 없다. 본인 ID가 아니면 403이다.
   * 내 정보 조회는 이쪽이 아니라 `AUTH.ME`를 쓴다 — ID를 모르는 상태에서도 된다.
   */
  USER: {
    BY_ID: (id: number) => `/api/user/${id}`,
  },
  /** 카카오 검색(자유 텍스트) + ISBN 단건 조회(카카오 + 국립중앙도서관 보강) */
  BOOK: {
    SEARCH: "/api/books",
    DETAIL: (isbn: string) => `/api/books/detail/${isbn}`,
  },
  MY_BOOK: {
    ROOT: "/api/my-book",
    /**
     * ISBN으로 내 서재 등록 여부를 묻는다. 하이픈이 있어도 되고 BE가 ISBN-13으로
     * 정규화한다. **없으면 404가 아니라 200 + `data: null`이다.**
     */
    BY_ISBN: (isbn: string) => `/api/my-book/by-isbn/${isbn}`,
    BY_ID: (id: number) => `/api/my-book/${id}`,
  },
  READING_LOG: {
    ROOT: "/api/reading-log",
    BY_ID: (id: number) => `/api/reading-log/${id}`,
  },
  BOOK_NOTE: {
    /** 비로그인 조회 가능. 섹션 문구의 단일 출처라 FE에 하드코딩하지 않는다. */
    TEMPLATES: "/api/book-note/templates",
    /** 사용자가 만든 템플릿. 기본 템플릿과 달리 로그인이 필요하다. */
    CUSTOM_TEMPLATES: "/api/book-note/custom-templates",
    CUSTOM_TEMPLATE_BY_ID: (id: number) =>
      `/api/book-note/custom-templates/${id}`,
    /**
     * MyBook당 노트가 최대 1개라 조회·저장(PUT upsert)·삭제 모두 `myBookId`를 키로 쓴다.
     * **아직 안 썼으면 404가 아니라 200 + `data: null`이다.**
     */
    BY_MY_BOOK_ID: (myBookId: number) =>
      `/api/book-note/by-my-book/${myBookId}`,
  },
  /**
   * 자유 텍스트 자동완성(초성 매칭 지원). `query`가 **선택**이라 생략하면
   * 전체 태그를 `limit`만큼 돌려준다 — 검색 전용이 아니라 목록 겸용이다.
   */
  TAG: {
    ROOT: "/api/tag",
  },
  /** 인기 태그 집계. 비로그인 조회 가능하고 2명 이상이 쓴 태그만 내려온다. */
  PUBLIC_TAG: {
    ROOT: "/api/public-tag",
  },
  MY_BOOK_TAG: {
    ROOT: "/api/my-book-tag",
    BY_ID: (id: number) => `/api/my-book-tag/${id}`,
  },
  QUOTE: {
    ROOT: "/api/quote",
    BY_ID: (id: number) => `/api/quote/${id}`,
  },
  READING_GOAL: {
    ROOT: "/api/reading-goal",
    BY_ID: (id: number) => `/api/reading-goal/${id}`,
  },
  /** 인프라 프로브용. FE에서 호출하지 않는다. */
  HEALTH: "/api/health",
} as const;
