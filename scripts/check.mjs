import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

/**
 * 커밋 전에 돌리는 전체 검사. 서로 의존하지 않으므로 동시에 실행한다.
 * `next build`는 오래 걸려 넣지 않았다 — 화면을 연결한 뒤 따로 돌린다.
 */
const CHECKS = [
  { name: "타입", command: "tsc", args: ["--noEmit"] },
  { name: "린트", command: "eslint", args: [] },
  { name: "구조", command: "node", args: ["scripts/check-slices.mjs"] },
  { name: "테스트", command: "vitest", args: ["run"] },
];

const root = fileURLToPath(new URL("..", import.meta.url));

function runCheck({ name, command, args }) {
  return new Promise((resolve) => {
    const startedAt = performance.now();
    const chunks = [];
    // npm 스크립트로 실행하면 node_modules/.bin이 PATH에 들어 있다.
    const child = spawn(command, args, { cwd: root });

    const finish = (passed) => {
      const seconds = ((performance.now() - startedAt) / 1000).toFixed(1);
      console.log(`[${name}] ${passed ? "통과" : "실패"} (${seconds}초)`);
      resolve({ name, passed, output: Buffer.concat(chunks).toString() });
    };

    child.stdout.on("data", (chunk) => chunks.push(chunk));
    child.stderr.on("data", (chunk) => chunks.push(chunk));
    child.on("error", (error) => {
      chunks.push(
        Buffer.from(`${error.message}\n"npm run check"로 실행하세요.\n`),
      );
      finish(false);
    });
    child.on("close", (code) => {
      // 실행 자체가 실패하면(error) 이미 끝낸 검사다. 두 번 출력하지 않는다.
      if (child.pid !== undefined) finish(code === 0);
    });
  });
}

const results = await Promise.all(CHECKS.map(runCheck));
const failures = results.filter(({ passed }) => !passed);

for (const { name, output } of failures) {
  console.log(`\n──── ${name} ────\n${output.trimEnd()}`);
}

if (failures.length > 0) {
  console.log(`\n실패: ${failures.map(({ name }) => name).join(", ")}`);
  process.exitCode = 1;
}
