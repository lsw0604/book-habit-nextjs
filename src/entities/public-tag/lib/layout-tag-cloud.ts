import type { PublicTag, PublicTagWeight } from "../model";
import { scatterKey } from "./select-public-tag-cloud";

/*
 * 좌표계
 * - 계산은 **보드 중심을 원점(0, 0)**으로 한다. 나선이 중심에서 시작하기 때문이다.
 *   x는 오른쪽, y는 아래쪽이 +다(화면 좌표와 같은 방향).
 * - 태그 상자(`Box`)도 **중심점**으로 들고 다닌다.
 * - 화면에 그릴 때만 마지막에 한 번, 보드 좌상단 기준 `left`/`top`으로 바꾼다
 *   (`toBoardLayout`).
 */

/**
 * 보드의 좌표계 폭(px). 실제 폭을 재지 않으려고 고정한다 — 가장 좁은 폰
 * (360px − 좌우 여백 16px×2 = 328px)에도 들어가는 값이라 어디서나 가운데 정렬만 하면 된다.
 */
export const TAG_CLOUD_BOARD_WIDTH = 320;

/**
 * 단계별 글자 크기·줄 높이. **`PublicTagCloud`의 `WEIGHT_CLASS_NAME`과 반드시 같아야
 * 한다** — 여기서 계산한 상자 크기로 겹침을 판정하므로, 한쪽만 바꾸면 태그가 겹친다.
 */
export const TAG_CLOUD_METRICS: Record<
  PublicTagWeight,
  { fontSize: number; lineHeight: number }
> = {
  1: { fontSize: 14, lineHeight: 1.5 }, // text-sm leading-normal
  2: { fontSize: 16, lineHeight: 1.6 }, // text-base leading-[1.6]
  3: { fontSize: 20, lineHeight: 1.35 }, // text-xl leading-[1.35]
};

/** 한글이 아닌 글자(Geist)의 평균 폭(em). 굵기 차이를 덮으려고 넉넉히 잡았다. */
const NON_HANGUL_EM = 0.65;
/** 한글·한자 등 전각 문자. Noto Sans KR에서 폭이 정확히 1em이다. */
const FULL_WIDTH_CHAR = /[ᄀ-ᇿ　-鿿가-힯＀-￯]/;

/** 나선을 따라 한 번에 도는 각도(rad). 작을수록 촘촘히 후보를 본다. */
const SPIRAL_ANGLE_STEP = 0.1;
/** 나선이 한 바퀴 돌 때마다 반지름이 늘어나는 양(px). */
const SPIRAL_GROWTH_PER_TURN = 8;
/**
 * 세로 반지름 비율. 1보다 작아 가로로 긴 타원형 구름이 된다. 너무 누르면 태그가
 * 몇 개의 가로 띠로 쌓여 줄처럼 보인다.
 */
const SPIRAL_Y_SCALE = 0.6;

/**
 * 단계별 나선 출발 반지름 범위(px). 큰 태그는 중심 근처에서, 작은 태그는 바깥에서
 * 출발한다 — 모두 중심에서 출발하면 작은 태그가 큰 태그 틈을 빽빽이 메워
 * 흩날리는 느낌이 사라진다.
 */
const START_RADIUS: Record<PublicTagWeight, { min: number; max: number }> = {
  3: { min: 0, max: 24 },
  2: { min: 28, max: 80 },
  1: { min: 56, max: 112 },
};
/**
 * 단계별 "첫 빈 자리보다 얼마나 더 바깥까지 후보를 볼지"(px). 큰 태그는 좁게 봐서
 * 중심을 지키고, 작은 태그는 넓게 봐서 멀리 흩날린다. `findFreeBox` 참고.
 */
const CANDIDATE_REACH: Record<PublicTagWeight, number> = {
  3: 8,
  2: 28,
  1: 44,
};
/**
 * 태그 둘레 여백의 범위(px). 태그마다 이 안에서 4px 단위로 고른다 — 여백이 모두
 * 같으면 빈틈없이 맞물려 타일처럼 규칙적으로 보인다.
 */
const MARGIN_MIN = 4;
const MARGIN_MAX = 20;

export interface TagCloudItem {
  tag: PublicTag;
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface TagCloudLayout {
  width: number;
  height: number;
  /** 입력 순서 그대로다(좌표만 붙인다). */
  items: TagCloudItem[];
}

interface Point {
  x: number;
  y: number;
}

/** 나선 위의 점. 중심에서 얼마나 멀리 왔는지(`radius`)도 함께 준다. */
interface SpiralPoint extends Point {
  radius: number;
}

interface Size {
  width: number;
  height: number;
}

/** 보드에 놓인(또는 놓아 볼) 태그 상자. 좌표는 **중심점**이다. */
interface Box extends Point, Size {
  /** 이 태그가 이웃과 띄우려는 여백. */
  margin: number;
}

/** 태그마다 고정된 흔들림 값. 렌더마다 같아야 해서 `tagId`로 정한다. */
interface Scatter {
  startAngle: number;
  startRadius: number;
  margin: number;
  /** [0, 1). 빈 자리 후보 중 몇 번째를 고를지. */
  candidatePick: number;
}

// ─── 크기 추정 ────────────────────────────────────────────────

/**
 * DOM을 재지 않고 글자 수로 크기를 추정한다. 한글은 1em, 그 외는 0.65em.
 * 보드보다 넓으면(태그 최대 30자) 보드 폭에서 줄바꿈된다고 보고 높이를 늘린다.
 */
function estimateSize(tag: PublicTag): Size {
  const { fontSize, lineHeight } = TAG_CLOUD_METRICS[tag.weight];
  const ems = [...tag.value].reduce(
    (sum, char) => sum + (FULL_WIDTH_CHAR.test(char) ? 1 : NON_HANGUL_EM),
    0,
  );
  const naturalWidth = Math.ceil(ems * fontSize);
  const lines = Math.ceil(naturalWidth / TAG_CLOUD_BOARD_WIDTH);

  return {
    width: Math.min(naturalWidth, TAG_CLOUD_BOARD_WIDTH),
    height: Math.ceil(fontSize * lineHeight) * lines,
  };
}

// ─── 흔들림 ───────────────────────────────────────────────────

/**
 * 시드 하나로 여러 개의 난수를 차례로 뽑는다(mulberry32). 결과는 [0, 1).
 * `Math.random()`을 쓰지 않는 이유는 서버·클라이언트 렌더 결과가 같아야 해서다.
 */
function createRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 2 ** 32;
  };
}

/** [min, max] 범위에서 4px 단위로 고른다(⑤ Base unit). */
function pickStep4(random: () => number, min: number, max: number): number {
  const steps = Math.floor((max - min) / 4);
  return min + Math.floor(random() * (steps + 1)) * 4;
}

/** 뽑는 순서(각도 → 반지름 → 여백 → 후보)를 바꾸면 모든 배치가 바뀐다. */
function pickScatter(tag: PublicTag): Scatter {
  const random = createRandom(scatterKey(tag.tagId));
  const { min, max } = START_RADIUS[tag.weight];

  return {
    startAngle: random() * Math.PI * 2,
    startRadius: min + random() * (max - min),
    margin: pickStep4(random, MARGIN_MIN, MARGIN_MAX),
    candidatePick: random(),
  };
}

// ─── 나선 ─────────────────────────────────────────────────────

/**
 * 중심을 돌며 점점 멀어지는 타원 나선 위의 점을 하나씩 내준다(끝나지 않는다 —
 * 부르는 쪽이 원하는 점을 찾으면 멈춘다).
 *
 * "각도 `angle` 방향으로 `radius`만큼 떨어진 점"을 x·y로 바꾸는 식이
 * `x = radius × cos(angle)`, `y = radius × sin(angle)`이다. 여기에 두 가지만 더한다.
 * - 한 바퀴 돌 때마다 반지름이 `SPIRAL_GROWTH_PER_TURN`씩 커진다 → 원이 아니라 나선
 * - y에만 `SPIRAL_Y_SCALE`을 곱한다 → 세로로 눌린 타원
 */
function* walkSpiral({
  startAngle,
  startRadius,
}: Scatter): Generator<SpiralPoint> {
  for (let turned = 0; ; turned += SPIRAL_ANGLE_STEP) {
    const radius =
      startRadius + (SPIRAL_GROWTH_PER_TURN * turned) / (Math.PI * 2);
    const angle = startAngle + turned;

    yield {
      radius,
      x: radius * Math.cos(angle),
      y: radius * SPIRAL_Y_SCALE * Math.sin(angle),
    };
  }
}

// ─── 상자 판정 ────────────────────────────────────────────────

const leftOf = (box: Box) => box.x - box.width / 2;
const rightOf = (box: Box) => box.x + box.width / 2;
const topOf = (box: Box) => box.y - box.height / 2;
const bottomOf = (box: Box) => box.y + box.height / 2;

/** 좌우가 보드 안에 들어오는지. 세로는 제한하지 않는다(보드가 길어진다). */
function fitsBoardWidth(box: Box): boolean {
  const boardEdge = TAG_CLOUD_BOARD_WIDTH / 2;
  return leftOf(box) >= -boardEdge && rightOf(box) <= boardEdge;
}

/**
 * 두 상자가 겹치는지. 둘 중 큰 여백만큼 떨어져 있어야 겹치지 않은 것으로 본다
 * (딱 붙어도 겹침이다). 한 축이라도 떨어져 있으면 겹치지 않는다.
 */
function overlaps(a: Box, b: Box): boolean {
  const gap = Math.max(a.margin, b.margin);
  const apartX = rightOf(a) + gap <= leftOf(b) || rightOf(b) + gap <= leftOf(a);
  const apartY = bottomOf(a) + gap <= topOf(b) || bottomOf(b) + gap <= topOf(a);
  return !apartX && !apartY;
}

// ─── 배치 ─────────────────────────────────────────────────────

/**
 * 태그 하나의 자리를 찾는다.
 *
 * 나선을 따라가며 보드 밖이거나 이미 놓인 상자와 겹치는 점은 건너뛴다. 여기까지는
 * 보통의 워드 클라우드와 같은데, **첫 빈 자리에 바로 놓지 않는다.** 첫 빈 자리는
 * 항상 이웃 가장자리에 딱 붙은 자리라, 모든 태그가 그렇게 놓이면 간격이 고르고
 * 가로 띠가 생겨 격자처럼 보인다. 그래서 첫 빈 자리에서 `CANDIDATE_REACH`만큼
 * 더 바깥까지 빈 자리를 모두 후보로 모으고, 그중 하나를 `tagId` 시드로 고른다 —
 * 붙은 자리가 뽑힐 수도, 뚝 떨어진 자리가 뽑힐 수도 있어 간격이 들쭉날쭉해진다.
 *
 * 첫 빈 자리는 항상 후보에 들어 있으므로 자리는 반드시 찾는다(세로는 무한히 커진다).
 * 보드 밖 점을 벽에 밀어 넣지 않고 건너뛰는 이유: 밀어 넣으면 가장자리 태그가
 * 벽을 따라 일렬로 붙는다. 단, 보드만큼 넓은 태그는 들어갈 x가 0 하나뿐이라
 * 가운데에 고정한다.
 */
function findFreeBox(tag: PublicTag, placed: readonly Box[]): Box {
  const size = estimateSize(tag);
  const scatter = pickScatter(tag);
  const isBoardWide = size.width >= TAG_CLOUD_BOARD_WIDTH;
  const candidates: Box[] = [];
  let reachLimit = Infinity;

  for (const point of walkSpiral(scatter)) {
    if (point.radius > reachLimit) break;

    const box: Box = {
      x: isBoardWide ? 0 : point.x,
      y: point.y,
      ...size,
      margin: scatter.margin,
    };

    if (!fitsBoardWidth(box)) continue;
    if (placed.some((other) => overlaps(box, other))) continue;

    if (candidates.length === 0) {
      reachLimit = point.radius + CANDIDATE_REACH[tag.weight];
    }
    candidates.push(box);
  }

  return candidates[Math.floor(scatter.candidatePick * candidates.length)];
}

/**
 * 중심 원점 좌표를 화면용 좌상단 좌표로 바꾼다. 보드 높이는 놓인 상자들의
 * 위·아래 끝으로 정한다 — absolute 자식은 부모 높이를 만들지 않는다.
 */
function toBoardLayout(
  tags: readonly PublicTag[],
  boxByTagId: ReadonlyMap<number, Box>,
): TagCloudLayout {
  const boxes = [...boxByTagId.values()];
  const boardTop = Math.min(...boxes.map(topOf));
  const boardBottom = Math.max(...boxes.map(bottomOf));
  const boardLeft = -TAG_CLOUD_BOARD_WIDTH / 2;

  return {
    width: TAG_CLOUD_BOARD_WIDTH,
    height: boxes.length === 0 ? 0 : Math.ceil(boardBottom - boardTop),
    items: tags.map((tag) => {
      const box = boxByTagId.get(tag.tagId)!;
      return {
        tag,
        left: Math.round(leftOf(box) - boardLeft),
        top: Math.round(topOf(box) - boardTop),
        width: box.width,
        height: box.height,
      };
    }),
  };
}

/**
 * 태그를 좌표 평면에 흩어 놓는다(워드 클라우드의 나선 배치).
 *
 * 큰 단계부터 하나씩 `findFreeBox`로 자리를 찾아 놓는다 — 먼저 놓인 큰 태그가
 * 중심을 차지하고, 작은 태그는 바깥에서 출발해(`START_RADIUS`) 가장자리로 흩어진다.
 * 태그를 버리지 않는다. 자리가 부족하면 보드가 세로로 길어진다.
 */
export function layoutTagCloud(tags: readonly PublicTag[]): TagCloudLayout {
  const placementOrder = [...tags].sort(
    (a, b) => b.weight - a.weight || b.count - a.count,
  );
  const boxByTagId = new Map<number, Box>();

  for (const tag of placementOrder) {
    boxByTagId.set(tag.tagId, findFreeBox(tag, [...boxByTagId.values()]));
  }

  return toBoardLayout(tags, boxByTagId);
}
