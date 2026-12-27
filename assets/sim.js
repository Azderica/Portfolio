// 실험 화면의 가상 검수 모델. 실제 서비스의 데이터나 성능과 무관하다.

export const COUNT = 400;
export const COST_SMALL = 1;
export const COST_LARGE = 20;
export const GOAL = { missed: 8, blocked: 12, cost: 3000 };

const SEED = 20261227;
const BAD_RATIO = 0.2;
const LARGE_THRESHOLD = 0.5;

function random(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp = (v) => Math.min(0.99, Math.max(0.01, v));

export function createItems(count = COUNT, seed = SEED) {
  const next = random(seed);
  const normal = () => Math.sqrt(-2 * Math.log(1 - next())) * Math.cos(2 * Math.PI * next());
  return Array.from({ length: count }, (_, i) => {
    const bad = i < count * BAD_RATIO;
    return {
      bad,
      small: clamp((bad ? 0.66 : 0.34) + normal() * 0.13),
      large: clamp((bad ? 0.8 : 0.2) + normal() * 0.13),
    };
  });
}

/** threshold 이상이면 반려. threshold에서 band 안쪽으로 애매한 상품만 큰 모델이 다시 본다. */
export function evaluate(items, { threshold, band }) {
  let missed = 0;
  let blocked = 0;
  let rechecked = 0;
  const outcomes = items.map((item) => {
    const recheck = band > 0 && Math.abs(item.small - threshold) <= band;
    const rejected = recheck ? item.large >= LARGE_THRESHOLD : item.small >= threshold;
    const wrong = rejected !== item.bad;
    if (recheck) rechecked += 1;
    if (wrong && item.bad) missed += 1;
    if (wrong && !item.bad) blocked += 1;
    return { recheck, wrong };
  });
  return { missed, blocked, rechecked, cost: items.length * COST_SMALL + rechecked * COST_LARGE, outcomes };
}

export const meetsGoal = (r) => r.missed <= GOAL.missed && r.blocked <= GOAL.blocked && r.cost <= GOAL.cost;
