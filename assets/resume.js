import { profile, works, companies, education, roles, skills } from "./content.js";
import { period } from "./timeline.js";

const shown = works.filter((w) => w.resume).sort((a, b) => b.from.localeCompare(a.from));

document.getElementById("resume").innerHTML = `
  <header>
    <h1>${profile.name}</h1>
    <p class="role">${profile.role}</p>
    <p class="links"><a href="mailto:${profile.email}">${profile.email}</a>${profile.links.map((l) => `<a href="${l.url}">${l.label}</a>`).join("")}</p>
    <p class="summary">${profile.summary}</p>
  </header>
  ${companies
    .map(
      (c) => `<section>
      <h2>${c.name}<span>${c.period}</span></h2>
      <p class="c-role">${c.role}</p>
      ${shown
        .filter((w) => w.company === c.name)
        .map(
          (w) => `<article>
          <h3>${w.title}<span>${period(w)}</span></h3>
          <p class="r">${w.result}</p>
          <ul>${w.actions.map((a) => `<li>${a}</li>`).join("")}</ul>
          <p class="stack">${w.stack.join(", ")}</p>
        </article>`,
        )
        .join("")}
    </section>`,
    )
    .join("")}
  <section>
    <h2>기술</h2>
    <dl>${skills.map((s) => `<dt>${s.group}</dt><dd>${s.items}</dd>`).join("")}</dl>
  </section>
  <section>
    <h2>맡은 역할</h2>
    <dl>${Object.entries(roles).reverse().map(([year, body]) => `<dt>${year}</dt><dd>${body}</dd>`).join("")}</dl>
  </section>
  <section>
    <h2>학력과 활동</h2>
    <dl>${education.map((x) => `<dt>${x.title}</dt><dd>${x.body}</dd>`).join("")}</dl>
  </section>`;

document.getElementById("print").addEventListener("click", () => print());
