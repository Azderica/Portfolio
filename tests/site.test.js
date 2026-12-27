import { test } from "node:test";
import assert from "node:assert/strict";
import { createItems, evaluate, meetsGoal, COUNT } from "../assets/sim.js";
import { maxConcurrent, toMonth } from "../assets/timeline.js";
import { works, strengths, areas } from "../assets/content.js";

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
    if (w.to) assert.ok(toMonth(w.from) <= toMonth(w.to), w.id);
  });
});
