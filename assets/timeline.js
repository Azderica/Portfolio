export const toMonth = (ym) => {
  const [y, m] = ym.split("-").map(Number);
  return y * 12 + m - 1;
};

const dot = (ym) => ym.replace("-", ".");

export const period = ({ from, to }) => (from === to ? dot(from) : `${dot(from)} ~ ${to ? dot(to) : "현재"}`);

export const isActive = (work, month, now) => toMonth(work.from) <= month && month <= toMonth(work.to ?? now);

/** 같은 달에 겹쳐 진행한 업무 수의 최댓값 */
export const maxConcurrent = (works, now) =>
  Math.max(...works.map((w) => works.filter((o) => isActive(o, toMonth(w.from), now)).length));

/** 기간이 하루라도 겹친 다른 업무 */
export const overlapping = (work, works, now) =>
  works.filter(
    (o) => o !== work && toMonth(o.from) <= toMonth(work.to ?? now) && toMonth(work.from) <= toMonth(o.to ?? now),
  );

/** 막대와 이름이 겹치지 않게 줄을 배정한다. extent는 그 업무가 차지하는 개월 수. */
export function assignLanes(works, extent) {
  const ends = [];
  const lanes = new Map();
  [...works]
    .sort((a, b) => toMonth(a.from) - toMonth(b.from))
    .forEach((w) => {
      const start = toMonth(w.from);
      const free = ends.findIndex((end) => end <= start);
      const lane = free === -1 ? ends.length : free;
      ends[lane] = start + extent(w);
      lanes.set(w.id, lane);
    });
  return { lanes, count: ends.length };
}
