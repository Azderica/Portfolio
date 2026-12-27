import { renderHome } from "./home.js";
import { renderWork } from "./work.js";
import { renderLab } from "./lab.js";

const main = document.getElementById("main");
const HOME_SECTIONS = ["history", "contact"];
let cleanup = null;
let current = null;

function parse() {
  const [, name = "", id] = location.hash.split("/");
  if (name === "work" && id) return { view: "work", id };
  if (name === "lab") return { view: "lab" };
  return { view: "home", section: HOME_SECTIONS.includes(name) ? name : null };
}

function draw(route) {
  cleanup?.();
  document.body.dataset.view = route.view;
  document.body.removeAttribute("data-area");
  document.querySelectorAll("[data-tab]").forEach((a) => a.toggleAttribute("aria-current", a.dataset.tab === route.view));
  if (route.view === "work") cleanup = renderWork(main, route.id, current?.view === "home");
  else if (route.view === "lab") cleanup = renderLab(main);
  else cleanup = renderHome(main, { returnTo: current?.id, intro: current === null && !route.section });
}

function show(route, { first = false } = {}) {
  const sameHome = current?.view === "home" && route.view === "home";
  const swap = () => {
    if (!sameHome) draw(route);
    const section = route.section && document.getElementById(route.section);
    if (section) section.scrollIntoView();
    else if (!first) scrollTo(0, 0);
    if (!first) (section ?? main).focus({ preventScroll: true });
    current = route;
  };
  const morph = (route.view === "work" || current?.view === "work") && document.startViewTransition;
  if (!morph || first || matchMedia("(prefers-reduced-motion: reduce)").matches) return swap();
  const from = current?.view === "home" && document.querySelector(`[data-bar="${route.id}"]`);
  if (from) from.style.viewTransitionName = "work";
  // 빠르게 이동하면 앞 전환이 취소된다. 화면은 이미 바뀌므로 무시한다.
  document.startViewTransition(swap).ready.catch(() => {});
}

addEventListener("hashchange", () => {
  if (location.hash === "#main") return main.focus();
  show(parse());
});
show(parse(), { first: true });
