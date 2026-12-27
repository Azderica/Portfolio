import { profile, strengths, areas, works, companies, extras, skills, listings } from "./content.js";
import { createItems, evaluate, meetsGoal, COUNT, COST_LARGE, GOAL } from "./sim.js";
import { toMonth, period, maxConcurrent } from "./timeline.js";

const main = document.getElementById("main");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const dragHint = matchMedia("(hover: hover)").matches ? "라벨을 좌우로 밀거나 방향키를 눌러도 됩니다." : "라벨을 좌우로 밀어도 됩니다.";
const DRAG_LIMIT = 90;
const SLIDE_MS = 320;
const BULK_COUNT = 10000;

const today = new Date();
const thisMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;
const number = (n) => n.toLocaleString("ko-KR");
const byId = (id) => works.find((w) => w.id === id);

/* ---------- 검수 ---------- */

const desk = { answers: [], elapsed: 0, shownAt: 0 };

function renderHome() {
  main.innerHTML = `
    <section class="home">
      <div class="intro">
        <h1><span>토스에서</span> <span>상품 서비스를 만드는</span> <span>서버 개발자,</span> <span>박명훈입니다</span></h1>
        <p>그중 검수가 어떤 일인지 상품 6개로 직접 해 보세요. 팔아도 되면 통과, 문제가 있으면 반려입니다.</p>
        <p class="intro-skip"><a href="#/work">바로 한 일 보기</a></p>
      </div>
      <div class="desk" id="desk"></div>
    </section>`;
  renderDesk();
}

function renderDesk() {
  const el = document.getElementById("desk");
  if (desk.answers.length === listings.length) return renderDeskResult(el);
  const item = listings[desk.answers.length];
  const last = desk.answers.at(-1);
  el.innerHTML = `
    <div class="belt">
      <article class="label" id="label">
        <p class="label-cat">${item.category}</p>
        <h2>${item.name}</h2>
        <p class="label-price">${item.price}</p>
        <p class="label-desc">${item.desc}</p>
        <p class="label-count">${listings.length}개 중 ${desk.answers.length + 1}번째</p>
      </article>
    </div>
    <div class="decide">
      <button type="button" class="reject" data-reject="true">반려</button>
      <button type="button" class="pass" data-reject="false">통과</button>
    </div>
    <p class="feedback" role="status">${last ? feedback(last) : dragHint}</p>`;
  desk.shownAt = performance.now();
  el.querySelectorAll("[data-reject]").forEach((b) =>
    b.addEventListener("click", () => decide(b.dataset.reject === "true")),
  );
  enableDrag(document.getElementById("label"));
}

const feedback = ({ item, correct }) => `<strong>${correct ? "맞았습니다" : "놓쳤습니다"}.</strong> ${item.name}: ${item.why}.`;

let deciding = false;
function decide(rejected) {
  if (deciding || desk.answers.length === listings.length) return;
  deciding = true;
  const item = listings[desk.answers.length];
  desk.elapsed += performance.now() - desk.shownAt;
  desk.answers.push({ item, rejected, correct: rejected === item.bad });
  const label = document.getElementById("label");
  label.style.transform = "";
  label.classList.add(rejected ? "out-reject" : "out-pass");
  setTimeout(() => {
    deciding = false;
    if (!document.getElementById("desk")) return;
    const hadFocus = document.activeElement?.dataset?.reject;
    renderDesk();
    if (hadFocus) document.querySelector(`[data-reject="${hadFocus}"]`)?.focus();
  }, reducedMotion.matches ? 0 : SLIDE_MS);
}

function enableDrag(label) {
  let startX = null;
  label.addEventListener("pointerdown", (e) => {
    startX = e.clientX;
    label.setPointerCapture(e.pointerId);
    label.classList.add("dragging");
  });
  label.addEventListener("pointermove", (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    label.style.transform = `translateX(${dx}px) rotate(${dx / 40}deg)`;
  });
  const end = (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    startX = null;
    label.classList.remove("dragging");
    if (e.type === "pointerup" && Math.abs(dx) > DRAG_LIMIT) return decide(dx < 0);
    label.style.transform = "";
  };
  label.addEventListener("pointerup", end);
  label.addEventListener("pointercancel", end);
}

function renderDeskResult(el) {
  const correct = desk.answers.filter((a) => a.correct).length;
  const perItem = desk.elapsed / 1000 / listings.length;
  const hours = Math.max(1, Math.round((perItem * BULK_COUNT) / 3600));
  el.innerHTML = `
    <div class="result">
      <h2>${listings.length}개 중 ${correct}개를 맞혔고, 하나에 ${perItem.toFixed(1)}초 걸렸습니다</h2>
      <p>이 속도로 ${number(BULK_COUNT)}개를 보면 쉬지 않고 ${number(hours)}시간입니다. 그래서 모델이 필요하고, 모델이 나아졌는지는 데이터로 확인해야 합니다. 그 실험을 체계로 만든 것이 올해 제가 한 일입니다.</p>
      <ul class="answers">
        ${desk.answers
          .map((a) => `<li class="${a.correct ? "" : "wrong"}"><span>${a.item.name}</span><span>${a.item.why}</span></li>`)
          .join("")}
      </ul>
      <div class="actions">
        <a class="button" href="#/lab">모델에게 맡겨 보기</a>
        <button type="button" class="plain" id="again">다시 검수하기</button>
      </div>
      <p class="note">이 사이트용으로 만든 가상 상품과 기준입니다.</p>
    </div>`;
  document.getElementById("again").addEventListener("click", () => {
    Object.assign(desk, { answers: [], elapsed: 0 });
    renderDesk();
  });
}

/* ---------- 실험 ---------- */

const items = createItems();
const lab = { threshold: 0.5, band: 0, runs: [] };
const PLOT = { width: 1000, height: 454, axis: 340, bins: 50, step: 14, radius: 6 };

function layoutDots() {
  const stacks = {};
  return items.map((item) => {
    const bin = Math.floor(item.small * PLOT.bins);
    const key = `${item.bad}-${bin}`;
    stacks[key] = (stacks[key] ?? 0) + 1;
    const offset = stacks[key] * PLOT.step - 2;
    return { x: ((bin + 0.5) / PLOT.bins) * PLOT.width, y: PLOT.axis + (item.bad ? offset : -offset) };
  });
}
const dots = layoutDots();

function renderLab() {
  main.innerHTML = `
    <section class="page lab">
      <h1>검수 모델의 기준을 정해 보세요</h1>
      <p class="lead">점 하나가 상품 하나입니다. 작은 모델이 위반 의심 점수를 매겼고, 노란 선 오른쪽은 반려됩니다. 애매한 구간만 큰 모델이 다시 보게 할 수 있습니다.</p>
      <div class="lab-grid">
        <figure class="plot">
          <svg viewBox="0 0 ${PLOT.width} ${PLOT.height}" role="img" aria-label="상품 ${COUNT}개의 위반 의심 점수 분포. 위쪽은 정상, 아래쪽은 위반 상품입니다.">
            <rect id="band" y="0" height="${PLOT.height}"></rect>
            <line class="axis" x1="0" x2="${PLOT.width}" y1="${PLOT.axis}" y2="${PLOT.axis}"></line>
            ${dots.map((d, i) => `<circle cx="${d.x}" cy="${d.y}" r="${PLOT.radius}" class="${items[i].bad ? "bad" : "good"}"></circle>`).join("")}
            <line id="cut" y1="0" y2="${PLOT.height}"></line>
          </svg>
          <figcaption>
            <span class="key good">정상 상품</span>
            <span class="key bad">위반 상품</span>
            <span class="key wrong">판단이 틀린 상품</span>
          </figcaption>
        </figure>
        <div class="controls">
          <label for="threshold">반려 기준 <output id="threshold-out"></output></label>
          <input id="threshold" type="range" min="20" max="80" value="${lab.threshold * 100}">
          <label for="bandwidth">큰 모델이 다시 볼 구간 <output id="band-out"></output></label>
          <input id="bandwidth" type="range" min="0" max="30" value="${lab.band * 100}">
          <dl class="scores" id="scores"></dl>
          <p class="goal" id="goal" role="status"></p>
          <button type="button" class="button" id="save">이 설정 기록하기</button>
        </div>
      </div>
      <div id="runs"></div>
      <div class="bridge">
        <h2>실제로는 이걸 계속 반복할 수 있어야 합니다</h2>
        <p>같은 데이터로 설정만 바꿔 비교해야 무엇이 나아졌는지 알 수 있습니다. 올해 저는 Langfuse를 도입하고, 상품 데이터로 자체 모델을 개발하고 튜닝하면서 학습과 추론 방법을 관리하는 체계를 만들었습니다.</p>
        <a class="button" href="#/work/toss-model">이 일 자세히 보기</a>
        <p class="note">화면의 데이터와 모델은 설명을 위해 만든 가상 예시이며, 실제 서비스의 수치가 아닙니다. 비용은 작은 모델 1회를 1, 큰 모델 1회를 ${COST_LARGE}으로 가정했습니다.</p>
      </div>
    </section>`;
  const threshold = document.getElementById("threshold");
  const bandwidth = document.getElementById("bandwidth");
  threshold.addEventListener("input", () => updateLab({ threshold: threshold.value / 100 }));
  bandwidth.addEventListener("input", () => updateLab({ band: bandwidth.value / 100 }));
  enablePlotDrag(threshold);
  document.getElementById("save").addEventListener("click", saveRun);
  updateLab({});
  renderRuns();
}

function enablePlotDrag(threshold) {
  const svg = main.querySelector(".plot svg");
  const move = (e) => {
    const box = svg.getBoundingClientRect();
    threshold.value = ((e.clientX - box.left) / box.width) * 100;
    updateLab({ threshold: threshold.value / 100 });
  };
  svg.addEventListener("pointerdown", (e) => {
    svg.setPointerCapture(e.pointerId);
    move(e);
  });
  svg.addEventListener("pointermove", (e) => svg.hasPointerCapture(e.pointerId) && move(e));
}

function updateLab(change) {
  Object.assign(lab, change);
  const result = evaluate(items, lab);
  const x = lab.threshold * PLOT.width;
  const half = lab.band * PLOT.width;
  const cut = document.getElementById("cut");
  cut.setAttribute("x1", x);
  cut.setAttribute("x2", x);
  const band = document.getElementById("band");
  band.setAttribute("x", x - half);
  band.setAttribute("width", half * 2);
  main.querySelectorAll(".plot circle").forEach((c, i) => c.classList.toggle("wrong", result.outcomes[i].wrong));
  document.getElementById("threshold-out").textContent = `${Math.round(lab.threshold * 100)}점`;
  document.getElementById("band-out").textContent = lab.band ? `±${Math.round(lab.band * 100)}점, ${result.rechecked}개` : "없음";
  document.getElementById("scores").innerHTML = [
    ["놓친 위반", result.missed, GOAL.missed, "개"],
    ["잘못 막은 정상", result.blocked, GOAL.blocked, "개"],
    ["비용", result.cost, GOAL.cost, ""],
  ]
    .map(
      ([name, value, goal, unit]) =>
        `<div class="${value <= goal ? "met" : ""}"><dt>${name}</dt><dd>${number(value)}${unit}</dd><dd class="target">목표 ${number(goal)}${unit} 이하</dd></div>`,
    )
    .join("");
  const met = meetsGoal(result);
  const goal = document.getElementById("goal");
  goal.classList.toggle("met", met);
  const message = met ? "세 목표를 모두 맞췄습니다." : "세 목표를 동시에 맞추는 설정이 있습니다.";
  if (goal.textContent !== message) goal.textContent = message;
}

function saveRun() {
  const { missed, blocked, cost } = evaluate(items, lab);
  lab.runs.push({ threshold: lab.threshold, band: lab.band, missed, blocked, cost, met: meetsGoal({ missed, blocked, cost }) });
  renderRuns();
}

function renderRuns() {
  const el = document.getElementById("runs");
  if (!lab.runs.length) return;
  el.innerHTML = `
    <div class="runs"><table>
      <caption>실험 기록</caption>
      <thead><tr><th>실험</th><th>기준</th><th>재확인</th><th>놓친 위반</th><th>잘못 막음</th><th>비용</th><th>목표</th></tr></thead>
      <tbody>${lab.runs
        .map(
          (r, i) =>
            `<tr class="${r.met ? "met" : ""}"><td>${i + 1}</td><td>${Math.round(r.threshold * 100)}</td><td>±${Math.round(r.band * 100)}</td><td>${r.missed}</td><td>${r.blocked}</td><td>${number(r.cost)}</td><td>${r.met ? "달성" : "미달"}</td></tr>`,
        )
        .join("")}</tbody>
    </table></div>`;
}

/* ---------- 한 일 ---------- */

let area = "all";

function renderWork(id) {
  const selected = byId(id);
  const start = Math.min(...works.map((w) => toMonth(w.from)));
  const end = toMonth(thisMonth) + 1;
  const pct = (m) => ((m - start) / (end - start)) * 100;
  const firstYear = Math.ceil(start / 12);
  const years = Array.from({ length: today.getFullYear() - firstYear + 1 }, (_, i) => firstYear + i);
  const shown = works.filter((w) => area === "all" || w.areas.includes(area));

  main.innerHTML = `
    <section class="page work ${selected ? "has-detail" : ""}">
      <div class="work-list">
        <h1>한 일</h1>
        <p class="lead">막대는 진행한 기간입니다. 가장 많을 때는 주요 업무 ${maxConcurrent(works, thisMonth)}개를 같은 달에 진행했습니다.</p>
        <div class="filters" role="group" aria-label="분야로 거르기">
          ${[["all", "전체"], ...Object.entries(areas)]
            .map(([key, name]) => `<button type="button" data-area="${key}" aria-pressed="${area === key}">${name}</button>`)
            .join("")}
        </div>
        <div class="years" aria-hidden="true">${years.map((y) => `<span style="left:${pct(y * 12)}%">${y}</span>`).join("")}</div>
        <ul class="gantt">
          ${shown
            .map((w) => {
              const left = pct(toMonth(w.from));
              const width = pct(toMonth(w.to ?? thisMonth) + 1) - left;
              return `<li><a href="#/work/${w.id}" ${w.id === id ? 'aria-current="true"' : ""}>
                <span class="g-title">${w.title}</span><span class="g-meta">${w.company}, ${period(w)}</span>
                <span class="track"><span class="span ${w.company === "토스" ? "now" : ""}" style="left:${left}%;width:${width}%"></span></span>
              </a></li>`;
            })
            .join("")}
        </ul>
      </div>
      ${selected ? detail(selected) : ""}
    </section>`;
  main.querySelectorAll("[data-area]").forEach((b) =>
    b.addEventListener("click", () => {
      area = b.dataset.area;
      renderWork(id);
      main.querySelector(`[data-area="${area}"]`).focus();
    }),
  );
}

const detail = (w) => `
  <article class="detail" id="detail" tabindex="-1">
    <a class="back" href="#/work">목록으로</a>
    <p class="d-meta">${w.company}, ${period(w)}</p>
    <h2>${w.title}</h2>
    <p class="d-result">${w.result}</p>
    <h3>풀어야 했던 문제</h3>
    <p>${w.problem}</p>
    <h3>한 일</h3>
    <ul>${w.actions.map((a) => `<li>${a}</li>`).join("")}</ul>
    <h3>기술</h3>
    <p>${w.stack.join(", ")}</p>
    ${w.articles ? `<h3>직접 쓴 글</h3><ul>${w.articles.map((a) => `<li><a href="${a.url}" target="_blank" rel="noopener">${a.label}</a></li>`).join("")}</ul>` : ""}
    ${w.id === "toss-model" ? `<a class="button" href="#/lab">예시 실험 해 보기</a>` : ""}
  </article>`;

/* ---------- 소개 ---------- */

function renderAbout() {
  main.innerHTML = `
    <section class="page about">
      <h1>이렇게 일합니다</h1>
      <div class="strengths">
        ${strengths
          .map(
            (s) => `<section><h2>${s.title}</h2><div><p>${s.body}</p>
            <p class="proof">${s.works.map((id) => `<a href="#/work/${id}">${byId(id).title}</a>`).join("")}</p></div></section>`,
          )
          .join("")}
      </div>
      <div class="facts">
        <section><h2>경력</h2><dl>${companies.map((c) => `<dt>${c.name}</dt><dd>${c.role}<br>${c.period}</dd>`).join("")}</dl></section>
        <section><h2>기술</h2><dl>${skills.map((s) => `<dt>${s.group}</dt><dd>${s.items}</dd>`).join("")}</dl></section>
        <section><h2>그 밖에</h2><dl>${extras.map((x) => `<dt>${x.title}</dt><dd>${x.body}</dd>`).join("")}</dl></section>
      </div>
      <div class="contact">
        <h2>함께 풀 문제가 있다면 메일 주세요</h2>
        <a class="mail" href="mailto:${profile.email}">${profile.email}</a>
        <p>${profile.links.map((l) => `<a href="${l.url}" target="_blank" rel="noopener">${l.label}</a>`).join("")}<a href="./resume.html">간단 이력서</a></p>
      </div>
    </section>`;
}

/* ---------- 화면 전환 ---------- */

const views = { home: renderHome, lab: renderLab, work: renderWork, about: renderAbout };

function route({ initial = false } = {}) {
  const [, name = "", id] = location.hash.split("/");
  const view = views[name] ? name : "home";
  const previous = document.body.dataset.view;
  document.body.dataset.view = view;
  document.querySelectorAll("[data-tab]").forEach((a) => {
    if (a.dataset.tab === view) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  views[view](id);
  if (initial) return;
  const target = view === "work" && byId(id) ? document.getElementById("detail") : main;
  target.focus({ preventScroll: true });
  const narrow = matchMedia("(max-width: 900px)").matches;
  if (previous !== view || narrow) scrollTo(0, 0);
}

addEventListener("hashchange", () => {
  if (location.hash === "#main") return main.focus();
  route();
});
addEventListener("keydown", (e) => {
  if (document.body.dataset.view !== "home" || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === "ArrowLeft") decide(true);
  if (e.key === "ArrowRight") decide(false);
});
route({ initial: true });
