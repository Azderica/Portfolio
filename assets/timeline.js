export const toMonth = (ym) => {
  const [y, m] = ym.split("-").map(Number);
  return y * 12 + m - 1;
};

export const period = ({ from, to }) => `${from.replace("-", ".")} ~ ${to ? to.replace("-", ".") : "현재"}`;

/** 같은 달에 겹쳐 진행한 업무 수의 최댓값 */
export function maxConcurrent(works, now) {
  const months = works.flatMap((w) => [toMonth(w.from)]);
  return Math.max(
    ...months.map((m) => works.filter((w) => toMonth(w.from) <= m && m <= toMonth(w.to ?? now)).length),
  );
}
