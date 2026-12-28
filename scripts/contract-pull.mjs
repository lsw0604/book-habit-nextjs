import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const DEFAULT_URL = "http://localhost:3000/api-json";
const TIMEOUT_MS = 10_000;
const HTTP_METHODS = ["get", "post", "put", "patch", "delete"];

/**
 * 객체 키를 정렬해 문자열로 만든다. 백엔드가 키 순서만 바꿔도 diff가 생기면 정작 계약이
 * 바뀐 곳을 찾을 수 없다. 배열은 순서에 뜻이 있을 수 있어 그대로 둔다.
 *
 * @param {unknown} value
 * @returns {string}
 */
export function stableStringify(value) {
  const sortKeys = (_key, current) =>
    current && typeof current === "object" && !Array.isArray(current)
      ? Object.fromEntries(
          Object.entries(current).sort(([a], [b]) => (a < b ? -1 : 1)),
        )
      : current;

  return `${JSON.stringify(value, sortKeys, 2)}\n`;
}

/**
 * 명세와 `docs/api-mapping.md` 표에서 한쪽에만 있는 오퍼레이션을 찾는다.
 *
 * @param {{ paths: Record<string, object> }} spec
 * @param {string} mappingMarkdown
 * @returns {{ onlyInSpec: string[], onlyInMapping: string[] }}
 */
export function diffOperations(spec, mappingMarkdown) {
  const inSpec = new Set(
    Object.entries(spec.paths).flatMap(([path, operations]) =>
      Object.keys(operations)
        .filter((method) => HTTP_METHODS.includes(method))
        .map((method) => `${method.toUpperCase()} ${path}`),
    ),
  );
  const rows = mappingMarkdown.matchAll(
    /^\|\s*(GET|POST|PUT|PATCH|DELETE)\s*\|\s*`([^`?]+)/gm,
  );
  const inMapping = new Set(
    Array.from(rows, ([, method, path]) => `${method} ${path}`),
  );

  return {
    onlyInSpec: [...inSpec].filter((name) => !inMapping.has(name)).sort(),
    onlyInMapping: [...inMapping].filter((name) => !inSpec.has(name)).sort(),
  };
}

/** @param {string} file */
const readIfExists = (file) => {
  try {
    return readFileSync(file, "utf8");
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
};

/**
 * 명세를 받아 저장한다. 제대로 받았을 때만 쓰므로 실패해도 기존 파일이 남는다.
 *
 * @param {string} url
 * @param {string} outFile
 * @returns {Promise<{ spec: { paths: Record<string, object> }, changed: boolean }>}
 */
export async function pullContract(url, outFile) {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`응답 상태 ${response.status}`);

  const spec = await response.json();
  if (!spec?.paths) throw new Error("OpenAPI 명세가 아닙니다");

  const text = stableStringify(spec);
  const changed = readIfExists(outFile) !== text;

  if (changed) {
    mkdirSync(dirname(outFile), { recursive: true });
    writeFileSync(outFile, text);
  }

  return { spec, changed };
}

const printList = (title, names) =>
  console.log(
    names.length > 0
      ? `${title}:\n${names.map((name) => `  ${name}`).join("\n")}`
      : `${title}: 없음`,
  );

async function main() {
  const url = process.env.CONTRACT_URL ?? DEFAULT_URL;
  const fromRoot = (path) =>
    fileURLToPath(new URL(`../${path}`, import.meta.url));

  let result;
  try {
    result = await pullContract(url, fromRoot("docs/contracts/openapi.json"));
  } catch (error) {
    console.error(`${url}에서 명세를 받지 못했습니다(${error.message}).`);
    console.error("백엔드를 켠 뒤 다시 실행하세요. 기존 파일은 그대로입니다.");
    process.exitCode = 1;
    return;
  }

  console.log(
    result.changed
      ? "docs/contracts/openapi.json을 갱신했습니다. git diff로 바뀐 계약을 확인하세요."
      : "docs/contracts/openapi.json과 같습니다.",
  );

  const { onlyInSpec, onlyInMapping } = diffOperations(
    result.spec,
    readFileSync(fromRoot("docs/api-mapping.md"), "utf8"),
  );
  printList("명세에만 있음(docs/api-mapping.md에 추가)", onlyInSpec);
  printList("매핑표에만 있음(docs/api-mapping.md에서 삭제)", onlyInMapping);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
