import { areas, companies, education, eras, profile, roles, skills, strengths, works } from "./content.js";
import { assignLanes, isActive, maxConcurrent, period, toMonth } from "./timeline.js";
import { byId, now } from "./shared.js";

const START = toMonth(eras[0].from);
const END = toMonth(now);
const MONTHS = END - START + 1;
const INTRO_MS = 2200;
const PLAY_MS_PER_MONTH = 170;
const DRAG_SLOP = 5;
const LABEL_GAP = 28;

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const clampMonth = (m) => Math.min(END, Math.max(START, m));

export function renderHome(main, { returnTo, intro }) {
  const years = Array.from({ length: Math.floor(END / 12) - Math.floor(START / 12) + 1 }, (_, i) => Math.floor(START / 12) + i);
  main.innerHTML = `
    <section class="stage" aria-label="이력 타임라인">
      <div class="say">
        <h1><span class="say-name">${profile.name}은</span><span id="era"></span></h1>
        <div class="then">
          <p id="then-title"></p>
          <ul id="then-list"></ul>
        </div>
      </div>
      <div class="reel">
        <p class="flag" id="flag" aria-hidden="true"></p>
        <div class="strip" id="strip" tabindex="0" role="group" aria-label="좌우로 움직여 시기를 바꿉니다">
          <div class="film" id="film">
            ${years.map((y) => `<span class="year" style="--m:${Math.max(0, y * 12 - START)}">${y}</span>`).join("")}
          </div>
        </div>
      </div>
      <div class="keys">
        <button type="button" id="play">처음부터 재생</button>
        <div class="jump" role="group" aria-label="연도로 이동">${years.map((y) => `<button type="button" data-year="${y}">${y}</button>`).join("")}</div>
        <p class="legend">${Object.entries(areas).map(([k, v]) => `<span data-area="${k}">${v}</span>`).join("")}</p>
      </div>
    </section>

    <section class="now" aria-labelledby="now-title">
      <h2 id="now-title">올해 저는 서버 개발자에서 한 걸음 더 나갔습니다</h2>
      <p class="now-lead">${profile.summary}</p>
      <div class="ways">
        ${strengths
          .map(
            (s) => `<article data-area="${byId(s.works[0]).areas[0]}"><h3>${s.title}</h3><p>${s.body}</p>
            <ul>${s.works.map((id) => `<li><a href="#/work/${id}">${byId(id).title}</a></li>`).join("")}</ul></article>`,
          )
          .join("")}
      </div>
      <a class="try" href="#/lab"><strong>모델 실험을 직접 해 보세요</strong><span>상품 6개를 검수하고, 검수 모델의 기준을 정해 봅니다. 3분이면 됩니다.</span></a>
    </section>

    <section class="history" id="history" tabindex="-1" aria-labelledby="history-title">
      <h2 id="history-title">이력</h2>
      <p class="history-lead">큰 프로젝트를 하면서 다른 일을 함께 맡아 왔습니다. 가장 많을 때는 같은 달에 ${maxConcurrent(works, now)}개를 진행했습니다.</p>
      ${companies.map(companyBlock).join("")}
    </section>

    <section class="contact" id="contact" tabindex="-1">
      <div class="about">
        <div><h2>기술</h2><dl>${skills.map((s) => `<dt>${s.group}</dt><dd>${s.items}</dd>`).join("")}</dl></div>
        <div><h2>학력과 활동</h2><dl>${education.map((e) => `<dt>${e.title}</dt><dd>${e.body}</dd>`).join("")}</dl></div>
      </div>
      <h2 class="ask">함께 풀 문제가 있다면<br>메일 주세요</h2>
      <a class="mail" href="mailto:${profile.email}">${profile.email}</a>
      <p class="links">${profile.links.map((l) => `<a href="${l.url}" target="_blank" rel="noopener">${l.label}</a>`).join("")}<a href="./resume.html">인쇄용 이력서</a></p>
    </section>`;
  return setupReel({ returnTo, intro });
}

function companyBlock(c) {
  const mine = works.filter((w) => w.company === c.name).sort((a, b) => toMonth(b.from) - toMonth(a.from));
  const groups = Map.groupBy ? Map.groupBy(mine, yearOf) : mine.reduce((m, w) => m.set(yearOf(w), [...(m.get(yearOf(w)) ?? []), w]), new Map());
  return `<section class="company">
    <header><h3>${c.name}</h3><p>${c.role}</p><p>${c.period}</p></header>
    <div>${[...groups]
      .map(
        ([year, list]) => `<div class="annual"><h4>${year}</h4><div>
        <ul>${list
          .map(
            (w) => `<li><a href="#/work/${w.id}" data-area="${w.areas[0]}"><span class="h-title">${w.title}</span><span class="h-result">${w.result}</span><span class="h-period">${period(w)}</span></a></li>`,
          )
          .join("")}</ul>
        ${roles[year] ? `<p class="role">${roles[year]}</p>` : ""}
      </div></div>`,
      )
      .join("")}</div>
  </section>`;
}
const yearOf = (w) => Number(w.from.slice(0, 4));

/* 타임라인: 가로 스크롤 위치가 곧 시기다 */
function setupReel({ returnTo, intro }) {
  const strip = document.getElementById("strip");
  const film = document.getElementById("film");
  const play = document.getElementById("play");
  const life = new AbortController();
  const { signal } = life;
  let monthWidth = 0;
  let month = null;
  let frame = 0;

  const scrollFor = (m) => (m - START + 0.5) * monthWidth;

  function layout() {
    const keep = month ?? END;
    const style = getComputedStyle(strip);
    monthWidth = parseFloat(style.getPropertyValue("--month"));
    const measure = document.createElement("canvas").getContext("2d");
    measure.font = `650 ${style.getPropertyValue("--label").trim()} ${style.fontFamily}`;
    const span = (w) => toMonth(w.to ?? now) - toMonth(w.from) + 1;
    const labelWidth = (w) => measure.measureText(w.title).width + LABEL_GAP;
    const fits = (w) => labelWidth(w) <= span(w) * monthWidth;
    const { lanes, count } = assignLanes(works, (w) => span(w) + (fits(w) ? 0 : labelWidth(w) / monthWidth));
    film.querySelectorAll(".bar-work").forEach((b) => b.remove());
    film.style.setProperty("--months", MONTHS);
    strip.style.setProperty("--lanes", count);
    film.insertAdjacentHTML(
      "beforeend",
      works
        .map(
          (w) => `<a class="bar-work ${fits(w) ? "" : "outside"}" href="#/work/${w.id}" draggable="false" data-bar="${w.id}" data-area="${w.areas[0]}"
          style="--m:${toMonth(w.from) - START};--n:${span(w)};--lane:${lanes.get(w.id)}"><span>${w.title}</span></a>`,
        )
        .join(""),
    );
    month = null;
    strip.scrollLeft = scrollFor(keep);
    update();
  }

  function update() {
    const next = clampMonth(START + Math.floor(strip.scrollLeft / monthWidth));
    if (next === month) return;
    month = next;
    const era = eras.findLast((e) => toMonth(e.from) <= month);
    const eraEl = document.getElementById("era");
    const text = era.lines.map((l) => `<span>${l}</span>`).join("");
    if (eraEl.innerHTML !== text) eraEl.innerHTML = text;
    const y = Math.floor(month / 12);
    document.getElementById("flag").textContent = `${y}년 ${(month % 12) + 1}월`;
    const active = works.filter((w) => isActive(w, month, now));
    document.getElementById("then-title").textContent = active.length ? `이달에 진행한 일 ${active.length}개` : "";
    document.getElementById("then-list").innerHTML = active.map((w) => `<li data-area="${w.areas[0]}"><a href="#/work/${w.id}">${w.result}</a></li>`).join("");
    const ids = new Set(active.map((w) => w.id));
    film.querySelectorAll(".bar-work").forEach((b) => b.classList.toggle("on", ids.has(b.dataset.bar)));
    document.querySelectorAll("[data-year]").forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.year) === y)));
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    play.textContent = "처음부터 재생";
  }

  function glide(from, to, ms, ease) {
    stop();
    const began = performance.now();
    const step = (t) => {
      const p = Math.min(1, Math.max(0, (t - began) / ms));
      strip.scrollLeft = scrollFor(from) + (scrollFor(to) - scrollFor(from)) * ease(p);
      if (p < 1) frame = requestAnimationFrame(step);
      else stop();
    };
    frame = requestAnimationFrame(step);
  }
  const easeOut = (p) => 1 - (1 - p) ** 4;
  const goTo = (m, ms = 600) => (reduced() ? (stop(), (strip.scrollLeft = scrollFor(m))) : glide(month, m, ms, easeOut));

  strip.addEventListener("scroll", update, { passive: true });
  ["wheel", "touchstart", "keydown"].forEach((type) => strip.addEventListener(type, stop, { passive: true }));

  let drag = null;
  let moved = false;
  strip.addEventListener("pointerdown", (e) => {
    moved = false;
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    stop();
    drag = { x: e.clientX, left: strip.scrollLeft };
  });
  addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (Math.abs(dx) > DRAG_SLOP) moved = true;
    if (moved) strip.scrollLeft = drag.left - dx;
    strip.classList.toggle("dragging", moved);
  }, { signal });
  addEventListener("pointerup", () => {
    drag = null;
    strip.classList.remove("dragging");
  }, { signal });
  strip.addEventListener("click", (e) => moved && e.preventDefault(), true);

  play.addEventListener("click", () => {
    if (frame) return stop();
    glide(START, END, MONTHS * PLAY_MS_PER_MONTH, (p) => p);
    play.textContent = "멈춤";
  });
  document.querySelectorAll("[data-year]").forEach((b) =>
    b.addEventListener("click", () => {
      const y = Number(b.dataset.year);
      const first = works.map((w) => toMonth(w.from)).filter((m) => Math.floor(m / 12) === y);
      goTo(y === Math.floor(END / 12) ? END : clampMonth(first.length ? Math.max(...first) : y * 12 + 6));
    }),
  );

  let width = innerWidth;
  addEventListener("resize", () => {
    if (innerWidth === width) return;
    width = innerWidth;
    stop();
    layout();
  }, { signal });

  layout();
  document.fonts.ready.then(() => !signal.aborted && !frame && layout());
  const back = returnTo && byId(returnTo);
  if (back) {
    strip.scrollLeft = scrollFor(toMonth(back.to ?? now));
    update();
    film.querySelector(`[data-bar="${returnTo}"]`).style.viewTransitionName = "work";
  } else if (intro && !reduced()) {
    strip.scrollLeft = scrollFor(START);
    update();
    glide(START, END, INTRO_MS, easeOut);
  }
  return () => {
    stop();
    life.abort();
  };
}
