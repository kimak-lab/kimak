/**
 * Page script for the docs chrome that is not a Kimak component: the table of contents, the copy
 * buttons, the platform label of the search shortcut, and the system theme. Everything with
 * behavior a Kimak component has (tabs, toggles, menus, the search dialog, the mobile sheet) is
 * a React island.
 */
import { FRAMEWORK_EVENT, getFramework } from "../lib/framework";
import { DEFAULT_ICON_LIBRARY } from "../lib/icon-libraries";
import { watchSystemTheme } from "../lib/theme";

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^\w]+/g, "-")
    .replace(/^-|-$/g, "");
}

function buildToc() {
  const article = document.querySelector("[data-docs-article]");
  const list = document.querySelector("[data-toc]");
  const root = document.querySelector("[data-toc-root]");
  if (!(article instanceof HTMLElement) || !(list instanceof HTMLElement)) return;

  list.replaceChildren();
  // Headings inside a live preview belong to the example, not to the page outline.
  const headings = [...article.querySelectorAll("h2, h3")].filter(
    (heading) => !heading.closest("[data-demo]"),
  );
  for (const heading of headings) {
    if (!(heading instanceof HTMLElement)) continue;
    if (!heading.id) heading.id = slugify(heading.textContent ?? "");
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = `#${heading.id}`;
    link.textContent = heading.textContent;
    if (heading.tagName === "H3") link.dataset.depth = "3";
    item.append(link);
    list.append(item);
  }

  if (root instanceof HTMLElement) root.hidden = headings.length === 0;
  spyToc(
    headings.filter((h): h is HTMLElement => h instanceof HTMLElement),
    list,
  );
}

/** Heading counts as "current" once its top passes below the sticky header. */
const TOC_SPY_OFFSET = 96;

function spyToc(headings: HTMLElement[], list: HTMLElement) {
  if (headings.length === 0) return;
  const links = new Map(
    [...list.querySelectorAll("a")].map((link) => [link.getAttribute("href")?.slice(1), link]),
  );
  let frame = 0;

  const update = () => {
    frame = 0;
    const atBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    let active = headings[0];
    if (atBottom) active = headings[headings.length - 1];
    else {
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top > TOC_SPY_OFFSET) break;
        active = heading;
      }
    }
    for (const [id, link] of links) {
      if (id === active.id) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
  };

  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  update();
}

/**
 * The code a copy button copies: a `[data-code]` in the block whose framework and icon library
 * (when it has them) are the active ones. One in a shown tab panel wins (the package manager
 * tabs); else the first match, so Copy also works while a demo shows its Preview tab.
 */
function currentCode(block: Element): string {
  const framework = getFramework();
  const library = document.documentElement.dataset.iconLibrary ?? DEFAULT_ICON_LIBRARY;
  const matches = [...block.querySelectorAll<HTMLElement>("[data-code]")].filter(
    (el) =>
      (el.dataset.fw === undefined || el.dataset.fw === framework) &&
      (el.dataset.iconLib === undefined || el.dataset.iconLib === library),
  );
  const node = matches.find((el) => !el.closest("[hidden]")) ?? matches[0];
  return node?.textContent?.trim() ?? "";
}

/** How long "Copied" stays on the button. */
const COPIED_MS = 2000;
const copiedTimers = new WeakMap<Element, number>();

/** Shows the result on the button and announces it through the block's status region. */
function confirmCopy(button: Element, ok: boolean) {
  const label = button.querySelector("[data-copy-label]");
  const status = button.parentElement?.querySelector("[data-copy-status]");
  if (ok) button.setAttribute("data-copied", "");
  if (label) label.textContent = ok ? "Copied" : "Copy failed";
  if (status) status.textContent = ok ? "Copied to clipboard" : "Could not copy to the clipboard";

  window.clearTimeout(copiedTimers.get(button));
  copiedTimers.set(
    button,
    window.setTimeout(() => {
      button.removeAttribute("data-copied");
      if (label) label.textContent = "Copy";
      // Cleared so the same message is announced again on the next copy.
      if (status) status.textContent = "";
    }, COPIED_MS),
  );
}

async function copyFrom(button: Element) {
  const block = button.closest("[data-copy-root]");
  const text = block ? currentCode(block) : "";
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    confirmCopy(button, true);
  } catch {
    confirmCopy(button, false);
  }
}

document.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const copyButton = target.closest("[data-copy-code]");
  if (copyButton) void copyFrom(copyButton);
});

// The search shortcut reads ⌘K on Apple platforms.
if (/Mac|iPhone|iPad/.test(navigator.userAgent)) {
  document.querySelectorAll("[data-search-kbd]").forEach((el) => {
    el.textContent = "⌘K";
  });
}

/**
 * Framework toggles are `client:visible` islands, so one below the fold has not hydrated when
 * the framework changes. Press the active item on every toggle, as the boot script does before
 * paint; on a hydrated toggle React has already written the same values.
 */
function syncFrameworkToggles() {
  const current = getFramework();
  document.querySelectorAll("[data-set-framework]").forEach((el) => {
    const pressed = el.getAttribute("data-set-framework") === current;
    el.setAttribute("aria-pressed", String(pressed));
    el.setAttribute("data-state", pressed ? "on" : "off");
  });
}

window.addEventListener(FRAMEWORK_EVENT, syncFrameworkToggles);
watchSystemTheme();
buildToc();
