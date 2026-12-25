const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const EMAIL = "pranav.rayons@gmail.com";

// Mobile menu
const toggle = $(".menu-toggle"), menu = $("#mobile-navigation");
function setMenu(open) {
  toggle.setAttribute("aria-expanded", open);
  menu.classList.toggle("mobile-nav--open", open);
  menu.setAttribute("aria-hidden", !open);
  $$("a", menu).forEach(a => (a.tabIndex = open ? 0 : -1));
  document.body.style.overflow = open ? "hidden" : "";
}
toggle.onclick = () => setMenu(toggle.getAttribute("aria-expanded") !== "true");
[...$$("a", menu), $(".brand")].forEach(a => a.addEventListener("click", () => setMenu(false)));
addEventListener("keydown", e => e.key === "Escape" && setMenu(false));

// Scroll progress and back to top
const bar = $(".scroll-progress span"), toTop = $(".back-to-top");
function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  toTop.classList.toggle("back-to-top--visible", scrollY > 700);
}
addEventListener("scroll", onScroll, { passive: true });
addEventListener("resize", onScroll);
onScroll();
toTop.onclick = () => scrollTo({ top: 0, behavior: "smooth" });

// Active nav link and reveal animation
const spy = new IntersectionObserver(entries => {
  const seen = entries.filter(e => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
  if (seen) $$(".desktop-nav a").forEach(a => a.classList.toggle("active", a.hash === "#" + seen.target.id));
}, { rootMargin: "-18% 0px -62% 0px", threshold: [0, 0.1, 0.3] });
["home", "about", "work", "journey", "writing", "contact"].forEach(id => spy.observe($("#" + id)));
const reveal = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add("is-visible"); reveal.unobserve(e.target); }
}), { threshold: 0.12 });
$$("[data-reveal]").forEach(el => reveal.observe(el));

// Projects
const projects = $$(".project");
function openProject(project, open) {
  project.classList.toggle("project--open", open);
  $(".project__summary", project).setAttribute("aria-expanded", open);
  $(".project__details", project).hidden = !open;
}
projects.forEach(p => $(".project__summary", p).onclick = () => {
  const open = !p.classList.contains("project--open");
  projects.forEach(x => openProject(x, false));
  openProject(p, open);
});
const pick = (buttons, chosen) => buttons.forEach(b => {
  b.classList.toggle("active", b === chosen);
  b.setAttribute("aria-pressed", b === chosen);
});
const label = b => b.firstChild.textContent.trim();
const projectButtons = $$("#work .filter-bar button");
projectButtons.forEach(b => b.onclick = () => {
  pick(projectButtons, b);
  projects.forEach(p => {
    openProject(p, false);
    p.hidden = label(b) !== "All" && p.dataset.category !== label(b);
  });
});

// Journey
const older = $$(".timeline-item").slice(5), more = $(".timeline-more");
let full = false;
function journey() {
  older.forEach(x => (x.hidden = !full));
  more.firstChild.textContent = full ? "Show recent roles" : "View earlier journey";
  more.setAttribute("aria-expanded", full);
  $("svg", more).classList.toggle("rotated", full);
}
more.onclick = () => { full = !full; journey(); };
journey();

// Writing filters and search
const articleButtons = $$("#writing .filter-bar button");
const search = $(".article-search input"), clear = $(".article-search button");
const cards = $$(".article-card"), grid = $(".articles-grid"), empty = $(".empty-state");
let category = "All";
function filterArticles() {
  const q = search.value.trim().toLowerCase();
  let n = 0;
  cards.forEach((card, i) => {
    const matches = (category === "All" || $(".article-card__top span", card).textContent === category)
      && card.textContent.toLowerCase().includes(q);
    card.hidden = !matches;
    if (matches) n++;
    if (i === 0) card.classList.toggle("article-card--featured", category === "All" && !q);
  });
  clear.hidden = !search.value;
  grid.hidden = !n;
  empty.hidden = !!n;
  $(".writing-count").textContent = `${n} ${n === 1 ? "piece" : "pieces"}${category === "All" ? "" : " in " + category}`;
}
articleButtons.forEach(b => b.onclick = () => { category = label(b); pick(articleButtons, b); filterArticles(); });
search.oninput = filterArticles;
clear.onclick = () => { search.value = ""; filterArticles(); };
$("button", empty).onclick = () => { search.value = ""; articleButtons[0].click(); };
filterArticles();

// Copy email, contact card, share
async function copy(text) {
  try { await navigator.clipboard.writeText(text); }
  catch {
    const t = document.createElement("textarea");
    t.value = text;
    document.body.append(t);
    t.select();
    document.execCommand("copy");
    t.remove();
  }
}
const flash = (button, text) => {
  const old = button.innerHTML;
  button.textContent = text;
  button.disabled = true;
  setTimeout(() => { button.innerHTML = old; button.disabled = false; }, 2200);
};
const copyButton = $('[aria-label="Copy email address"]');
copyButton.onclick = async () => { await copy(EMAIL); flash(copyButton, "Copied"); };
const [vcardButton, shareButton] = $$(".footer-actions button");
vcardButton.onclick = () => {
  const card = ["BEGIN:VCARD", "VERSION:3.0", "N:Dwivedi;Pranav;;;", "FN:Pranav Dwivedi",
    "TITLE:Public Policy Professional & Author", "EMAIL;TYPE=INTERNET:" + EMAIL,
    "URL:https://about.me/pranavdwivedi", "URL:https://www.linkedin.com/pub/pranav-dwivedi/70/921/735",
    "ADR;TYPE=WORK:;;;New Delhi;;;India",
    "NOTE:Public policy, technology governance, startup ecosystems and responsible AI.",
    "END:VCARD"].join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([card], { type: "text/vcard" }));
  a.download = "pranav-dwivedi.vcf";
  a.click();
  URL.revokeObjectURL(a.href);
};
shareButton.onclick = async () => {
  try {
    if (navigator.share) { await navigator.share({ title: document.title, url: location.href }); flash(shareButton, "Shared"); }
    else { await copy(location.href); flash(shareButton, "Link copied"); }
  } catch (e) {
    if (e.name !== "AbortError") { await copy(location.href); flash(shareButton, "Link copied"); }
  }
};

// Contact form
const form = $(".contact-form"), note = $(".form-status", form);
note.hidden = true;
form.onsubmit = e => {
  e.preventDefault();
  const [name, email, topic, message] = $$("input, select, textarea", form).map(x => x.value);
  note.lastChild.textContent = " Your email app should now be open with this message ready to send.";
  note.hidden = false;
  location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(`${topic} — enquiry from ${name}`)}&body=${encodeURIComponent(`Hello Pranav,\n\n${message}\n\nRegards,\n${name}\n${email}`)}`;
};
