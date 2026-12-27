import { works } from "./content.js";
import { overlapping, period, toMonth } from "./timeline.js";
import { byId, now } from "./shared.js";

const ordered = [...works].sort((a, b) => toMonth(b.from) - toMonth(a.from));

export function renderWork(main, id) {
  const w = byId(id);
  if (!w) {
    main.innerHTML = `<section class="missing"><h1>없는 업무입니다</h1><p><a href="#/history">이력에서 다시 고르기</a></p></section>`;
    return null;
  }
  document.body.dataset.area = w.areas[0];
  const older = ordered[ordered.indexOf(w) + 1];
  const newer = ordered[ordered.indexOf(w) - 1];
  const beside = overlapping(w, works, now);
  main.innerHTML = `
    <article class="sheet" data-area="${w.areas[0]}">
      <header>
        <p>${w.company}, ${period(w)}</p>
        <p class="sheet-title">${w.title}</p>
      </header>
      <h1>${w.result}</h1>
      <div class="sheet-body">
        <section><h2>문제</h2><p>${w.problem}</p></section>
        <section><h2>한 일</h2><ul>${w.actions.map((a) => `<li>${a}</li>`).join("")}</ul></section>
        <section><h2>기술</h2><p>${w.stack.join(", ")}</p>${w.share ? `<h2>맡은 비중</h2><p>${w.share}</p>` : ""}
          ${w.articles ? `<h2>직접 쓴 글</h2><ul>${w.articles.map((a) => `<li><a href="${a.url}" target="_blank" rel="noopener">${a.label}</a></li>`).join("")}</ul>` : ""}
          ${id === "toss-model" ? `<p class="sheet-lab"><a href="#/lab">예시 실험 해 보기</a></p>` : ""}
        </section>
      </div>
      ${beside.length ? `<section class="beside"><h2>같은 시기에 함께 한 일</h2><ul>${beside.map((o) => `<li><a href="#/work/${o.id}">${o.title}</a></li>`).join("")}</ul></section>` : ""}
      <nav class="turn" aria-label="다른 업무">
        ${older ? `<a href="#/work/${older.id}"><span>이전 일</span>${older.title}</a>` : "<span></span>"}
        <a class="close" href="#/">타임라인으로</a>
        ${newer ? `<a href="#/work/${newer.id}"><span>다음 일</span>${newer.title}</a>` : "<span></span>"}
      </nav>
    </article>`;
  const onKey = (e) => e.key === "Escape" && (location.hash = "#/");
  addEventListener("keydown", onKey);
  return () => removeEventListener("keydown", onKey);
}
