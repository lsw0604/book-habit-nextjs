import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const SLICED_LAYERS = ["entities", "features", "widgets"];

const HOOK_FILE = /^(use\w+)\.tsx?$/;
const USE_CLIENT = /^\s*["']use client["']/;

/** 도구가 남기는 `.omc` 같은 폴더는 소스가 아니다. */
const visibleEntries = (dir) =>
  readdirSync(dir, { withFileTypes: true }).filter(
    (entry) => !entry.name.startsWith("."),
  );

function checkPublicApi(sliceDir, name) {
  const indexFile = join(sliceDir, "index.ts");

  if (!existsSync(indexFile)) {
    return [`${name}: index.ts가 없습니다. Public API를 만드세요.`];
  }

  // 일부 세그먼트를 일부러 감춘 슬라이스가 있어 "모두 재노출"은 강제하지 않는다.
  if (!/^\s*export\b/m.test(readFileSync(indexFile, "utf8"))) {
    return [`${name}/index.ts: 내보내는 것이 없습니다.`];
  }

  return [];
}

function checkHooks(sliceDir, name) {
  const hooksDir = join(sliceDir, "hooks");
  if (!existsSync(hooksDir)) return [];

  return visibleEntries(hooksDir).flatMap((entry) => {
    const hookName = HOOK_FILE.exec(entry.name)?.[1];
    if (!hookName) return [];

    const path = `${name}/hooks/${entry.name}`;
    const source = readFileSync(join(hooksDir, entry.name), "utf8");
    const violations = [];

    if (!USE_CLIENT.test(source)) {
      violations.push(`${path}: 첫 줄에 "use client"가 없습니다.`);
    }
    if (!new RegExp(`export (const|function) ${hookName}\\b`).test(source)) {
      violations.push(
        `${path}: ${hookName}를 export하지 않습니다. 파일과 훅 이름을 맞추세요.`,
      );
    }

    return violations;
  });
}

/**
 * 린트로 보기 어려운 슬라이스 구조 규칙(`docs/feature-recipe.md`)을 검사한다.
 *
 * @param {string} srcDir `src` 폴더의 경로
 * @returns {string[]} 위반 메시지. 없으면 빈 배열
 */
export function checkSlices(srcDir) {
  return SLICED_LAYERS.flatMap((layer) => {
    const layerDir = join(srcDir, layer);
    if (!existsSync(layerDir)) return [];

    return visibleEntries(layerDir)
      .filter((entry) => entry.isDirectory())
      .flatMap((entry) => {
        const sliceDir = join(layerDir, entry.name);
        const name = `${layer}/${entry.name}`;

        if (visibleEntries(sliceDir).length === 0) {
          return [`${name}: 빈 폴더입니다. 필요할 때 만드세요.`];
        }

        return [
          ...checkPublicApi(sliceDir, name),
          ...checkHooks(sliceDir, name),
        ];
      });
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const srcDir = fileURLToPath(new URL("../src", import.meta.url));
  const violations = checkSlices(srcDir);

  for (const violation of violations) console.error(violation);
  if (violations.length > 0) process.exitCode = 1;
  else console.log("슬라이스 구조 위반 없음");
}
