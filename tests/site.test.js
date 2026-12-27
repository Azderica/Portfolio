import { test } from "node:test";
import assert from "node:assert/strict";
import { createItems, evaluate, meetsGoal, COUNT } from "../assets/sim.js";
import { assignLanes, maxConcurrent, overlapping, period, toMonth } from "../assets/timeline.js";
import { works, strengths, areas, companies, eras } from "../assets/content.js";

const items = createItems();

test("createItems_같은시드_같은데이터", () => {
  assert.deepEqual(items, createItems());
});

test("evaluate_재확인없음_비용은상품수와같다", () => {
  assert.equal(evaluate(items, { threshold: 0.5, band: 0 }).cost, COUNT);
});

test("evaluate_기준을높이면_놓친위반은늘고잘못막은정상은준다", () => {
  const low = evaluate(items, { threshold: 0.35, band: 0 });
  const high = evaluate(items, { threshold: 0.65, band: 0 });
  assert.ok(high.missed > low.missed);
  assert.ok(high.blocked < low.blocked);
});

test("목표_작은모델만으로는못맞추고_재확인을섞으면맞춘다", () => {
  const thresholds = Array.from({ length: 61 }, (_, i) => 0.2 + i / 100);
  const bands = Array.from({ length: 30 }, (_, i) => (i + 1) / 100);
  assert.ok(!thresholds.some((threshold) => meetsGoal(evaluate(items, { threshold, band: 0 }))));
  const wins = thresholds.flatMap((threshold) => bands.map((band) => evaluate(items, { threshold, band }))).filter(meetsGoal);
  assert.ok(wins.length >= 10, `성공 설정 ${wins.length}개`);
});

test("maxConcurrent_겹친업무_최댓값", () => {
  const sample = [
    { from: "2024-01", to: "2024-03" },
    { from: "2024-03", to: "2024-05" },
    { from: "2024-04", to: null },
  ];
  assert.equal(maxConcurrent(sample, "2024-12"), 2);
});

test("content_참조와기간이유효하다", () => {
  const ids = new Set(works.map((w) => w.id));
  assert.equal(ids.size, works.length);
  strengths.flatMap((s) => s.works).forEach((id) => assert.ok(ids.has(id), id));
  works.forEach((w) => {
    w.areas.forEach((a) => assert.ok(areas[a], a));
    assert.ok(companies.some((c) => c.name === w.company), w.company);
    if (w.to) assert.ok(toMonth(w.from) <= toMonth(w.to), w.id);
  });
});

test("assignLanes_겹치는업무_다른줄에둔다", () => {
  const extent = (w) => toMonth(w.to ?? "2026-12") - toMonth(w.from) + 1;
  const { lanes, count } = assignLanes(works, extent);
  works.forEach((w) =>
    overlapping(w, works, "2026-12").forEach((o) => assert.notEqual(lanes.get(w.id), lanes.get(o.id), `${w.id} ${o.id}`)),
  );
  assert.equal(count, maxConcurrent(works, "2026-12"));
});

test("period_한달업무_한번만표시", () => {
  assert.equal(period({ from: "2024-04", to: "2024-04" }), "2024.04");
  assert.equal(period({ from: "2026-01", to: null }), "2026.01 ~ 현재");
});

test("eras_첫업무부터시작하고_시간순이다", () => {
  const starts = eras.map((e) => toMonth(e.from));
  assert.equal(starts[0], Math.min(...works.map((w) => toMonth(w.from))));
  assert.deepEqual(starts, [...starts].sort((a, b) => a - b));
});
