/** 아래 → 위. 참조는 항상 아래로만 한다(docs/architecture.md 1장 규칙 2). */
const LAYERS = ["shared", "entities", "features", "widgets", "views", "app"];

/** 슬라이스로 나뉘는 레이어. */
const SLICED_LAYERS = ["entities", "features", "widgets"];

/** 프레임워크를 몰라야 하는 레이어. 나중에 다른 프레임워크로 옮길 수 있어야 한다. */
const NEXT_FREE_LAYERS = ["shared", "entities", "features"];

/**
 * 규칙을 만들기 전부터 `next/*`를 직접 쓰던 파일. 새 파일을 여기에 추가하지 않는다.
 */
const NEXT_ALLOWED_FILES = [
  "entities/book/ui/book-overview.tsx",
  "features/delete-my-book/hooks/useDeleteMyBook.ts",
  "features/login/ui/login-form.tsx",
  "features/register/ui/register-form.tsx",
  "features/search-book/ui/search-book-form.tsx",
  "features/search-book/ui/search-book-list.tsx",
  "features/search-book/ui/search-book-recent.tsx",
  "shared/api/server/server-auth.ts",
  "shared/hooks/router/useQueryParams.ts",
  "shared/ui/thumbnail.tsx",
];

const isSliced = (layer) => SLICED_LAYERS.includes(layer);

function restrictedPatterns(layer, { allowNext }) {
  const upperLayers = LAYERS.slice(LAYERS.indexOf(layer) + 1);
  // 위 레이어는 아래 첫 패턴이 이미 막는다. 겹치면 같은 import가 두 번 보고된다.
  const lowerSlicedLayers = SLICED_LAYERS.filter(
    (other) => LAYERS.indexOf(other) < LAYERS.indexOf(layer),
  );

  const patterns = [];

  if (upperLayers.length > 0) {
    patterns.push({
      group: upperLayers.flatMap((upper) => [`@/${upper}`, `@/${upper}/**`]),
      message: `${layer}에서 위 레이어를 참조할 수 없습니다. 조합은 위 레이어에서 하세요.`,
    });
  }

  if (isSliced(layer)) {
    patterns.push(
      {
        group: [`@/${layer}/*`, `@/${layer}/*/**`],
        message:
          "같은 레이어의 슬라이스는 별칭으로 참조할 수 없습니다. 옆 슬라이스와 공유할 것은 entities나 shared로 내리고, 자기 슬라이스 안은 상대 경로를 쓰세요.",
      },
      {
        group: ["../../**"],
        message: "상대 경로로 슬라이스 밖을 참조할 수 없습니다.",
      },
    );
  }

  if (lowerSlicedLayers.length > 0) {
    patterns.push({
      group: lowerSlicedLayers.map((lower) => `@/${lower}/*/**`),
      message:
        "슬라이스 내부를 직접 참조할 수 없습니다. index.ts가 공개한 경로를 쓰세요.",
    });
  }

  if (!allowNext && NEXT_FREE_LAYERS.includes(layer)) {
    patterns.push({
      group: ["next/*"],
      message:
        "이 레이어에서 next/*를 새로 쓰지 않습니다. 이동과 링크는 콜백이나 슬롯으로 받아 위 레이어에 맡기세요.",
    });
  }

  return patterns;
}

const toConfig = (files, layer, options) => ({
  files,
  rules: {
    "no-restricted-imports": [
      "error",
      { patterns: restrictedPatterns(layer, options) },
    ],
  },
});

/**
 * 레이어 경계 규칙(docs/architecture.md 1장)을 ESLint 설정으로 만든다.
 *
 * ESLint는 같은 규칙의 앞 설정을 뒤 설정으로 **덮는다.** 그래서 금지 패턴을 파일
 * 묶음마다 한 배열에 모으고, 예외 파일은 `next/*`만 뺀 같은 배열을 맨 뒤에 다시 준다.
 *
 * 슬라이스마다 설정을 나누지 않는 이유는 자기 슬라이스도 별칭으로 부르지 않기
 * 때문이다. 레이어 별칭을 통째로 막으면 옆 슬라이스 참조가 함께 막히고, 새 슬라이스도
 * 자동으로 포함된다.
 *
 * @returns {import("eslint").Linter.Config[]}
 */
export function boundaryConfigs() {
  const layerConfigs = LAYERS.map((layer) =>
    toConfig([`src/${layer}/**/*.{ts,tsx}`], layer, { allowNext: false }),
  );

  const nextAllowedConfigs = NEXT_FREE_LAYERS.map((layer) =>
    toConfig(
      NEXT_ALLOWED_FILES.filter((file) => file.startsWith(`${layer}/`)).map(
        (file) => `src/${file}`,
      ),
      layer,
      { allowNext: true },
    ),
  );

  return [...layerConfigs, ...nextAllowedConfigs];
}
