import { fileURLToPath } from "node:url";

import { configDefaults, defineConfig } from "vitest/config";

// 날짜 키·시각 변환이 실행 환경의 시간대에 따라 달라지지 않게 고정한다.
process.env.TZ = "Asia/Seoul";

const resolvePath = (path: string) =>
  fileURLToPath(new URL(path, import.meta.url));

/** `.claude`에는 병렬 작업자의 worktree가 생긴다. 남의 테스트까지 돌리지 않는다. */
const exclude = [...configDefaults.exclude, ".next/**", ".claude/**"];

export default defineConfig({
  resolve: {
    alias: {
      "@test": resolvePath("./test"),
      "@": resolvePath("./src"),
    },
  },
  test: {
    env: {
      TZ: "Asia/Seoul",
      NEXT_PUBLIC_SERVER: "http://localhost:3000",
    },
    restoreMocks: true,
    projects: [
      {
        extends: true,
        test: {
          name: "node",
          environment: "node",
          include: ["**/*.test.ts"],
          exclude,
        },
      },
      {
        extends: true,
        test: {
          name: "dom",
          environment: "jsdom",
          include: ["**/*.test.tsx"],
          exclude,
          setupFiles: ["./test/setup-dom.ts"],
        },
      },
    ],
  },
});
