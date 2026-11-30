// Site navigation: sticky masthead, the small-screen Menu panel, and which section
// the reader is in. Without this file the links still show and still work (style.css
// only collapses them behind the Menu button once <html> has the "js" class).
document.documentElement.classList.add("js");

const masthead = document.getElementById("masthead");
const toggle = document.getElementById("menu-toggle");
const menu = document.getElementById("menu");
const small = matchMedia("(max-width: 62rem)");

// ---- the masthead's height, so anchored sections land below it ----------------------
const measure = () => document.documentElement.style.setProperty("--masthead-h", `${masthead.offsetHeight + 12}px`);
measure();
new ResizeObserver(measure).observe(masthead);

// ---- a hairline under the masthead once the page has moved --------------------------
const onScroll = () => masthead.toggleAttribute("data-scrolled", scrollY > 4);
addEventListener("scroll", onScroll, { passive: true });
onScroll();

// ---- the Menu panel ----------------------------------------------------------------
const isOpen = () => toggle.getAttribute("aria-expanded") === "true";

export function openMenu() {
  if (!small.matches || isOpen()) return;
  toggle.setAttribute("aria-expanded", "true");
  masthead.setAttribute("data-open", "");
}

export function closeMenu({ returnFocus = false } = {}) {
  if (!isOpen()) return;
  toggle.setAttribute("aria-expanded", "false");
  masthead.removeAttribute("data-open");
  if (returnFocus) toggle.focus();
}

toggle.addEventListener("click", () => (isOpen() ? closeMenu() : openMenu()));
menu.addEventListener("click", (e) => { if (e.target.closest("a")) closeMenu(); });
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && isOpen()) closeMenu({ returnFocus: true });
});
document.addEventListener("click", (e) => { if (isOpen() && !masthead.contains(e.target)) closeMenu(); });
// Tabbing out of the open panel closes it, so it never hides the page behind it.
masthead.addEventListener("focusout", (e) => {
  if (isOpen() && e.relatedTarget && !masthead.contains(e.relatedTarget)) closeMenu();
});
small.addEventListener("change", () => closeMenu());

// ---- which section is on screen: aria-current on its link, header and footer -------
const links = [...document.querySelectorAll(".nav a[data-spy]")];
const sections = links.map((a) => document.getElementById(a.dataset.spy)).filter(Boolean);

function mark(id) {
  for (const a of links) {
    if (a.dataset.spy === id) a.setAttribute("aria-current", "location");
    else a.removeAttribute("aria-current");
  }
}

// A section counts as current once its top passes a line just under the masthead.
function current() {
  const line = masthead.offsetHeight + innerHeight * 0.25;
  let id = sections[0]?.id;
  for (const s of sections) if (s.getBoundingClientRect().top <= line) id = s.id;
  // At the very bottom the last section wins, even if it is short.
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) id = sections.at(-1)?.id;
  return id;
}

let queued = false;
addEventListener("scroll", () => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => { queued = false; mark(current()); });
}, { passive: true });
mark(current());
