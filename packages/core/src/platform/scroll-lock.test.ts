// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { lockScroll } from "./scroll-lock.js";

const root = document.documentElement;
const body = document.body;

/** jsdom has no layout; fake a viewport with a scrollbar of `width` pixels. */
function setScrollbarWidth(width: number): void {
  Object.defineProperty(window, "innerWidth", { configurable: true, value: 1024 });
  Object.defineProperty(root, "clientWidth", { configurable: true, value: 1024 - width });
}

afterEach(() => {
  setScrollbarWidth(0);
  root.removeAttribute("style");
  body.removeAttribute("style");
});

describe("lockScroll", () => {
  it("hides overflow on the root element and restores it", () => {
    const unlock = lockScroll(document);
    expect(root.style.overflow).toBe("hidden");
    unlock();
    expect(root.style.overflow).toBe("");
    expect(root.hasAttribute("style")).toBe(false);
  });

  it("compensates the removed scrollbar with body padding and a CSS variable", () => {
    setScrollbarWidth(15);
    const unlock = lockScroll(document);
    expect(body.style.paddingRight).toBe("15px");
    expect(root.style.getPropertyValue("--kimak-scrollbar-width")).toBe("15px");
    unlock();
    expect(body.hasAttribute("style")).toBe(false);
    expect(root.hasAttribute("style")).toBe(false);
  });

  it("adds the scrollbar width to the body's existing padding", () => {
    setScrollbarWidth(15);
    body.style.paddingRight = "8px";
    const unlock = lockScroll(document);
    expect(body.style.paddingRight).toBe("23px");
    unlock();
    expect(body.style.paddingRight).toBe("8px");
  });

  it("does not compensate when the page has no scrollbar", () => {
    setScrollbarWidth(0);
    const unlock = lockScroll(document);
    expect(body.style.paddingRight).toBe("");
    expect(root.style.getPropertyValue("--kimak-scrollbar-width")).toBe("");
    unlock();
  });

  it("does not compensate when scrollbar-gutter: stable reserves the space", () => {
    setScrollbarWidth(15);
    root.style.setProperty("scrollbar-gutter", "stable both-edges");
    const unlock = lockScroll(document);
    expect(root.style.overflow).toBe("hidden");
    expect(body.style.paddingRight).toBe("");
    expect(root.style.getPropertyValue("--kimak-scrollbar-width")).toBe("");
    unlock();
    expect(root.getAttribute("style")).toBe("scrollbar-gutter: stable both-edges;");
  });

  it("restores the exact inline styles that were there before", () => {
    setScrollbarWidth(17);
    root.setAttribute("style", "color: red; overflow: scroll; margin: 0px;");
    body.setAttribute("style", "padding-right: 4px !important; background: blue;");
    const rootBefore = root.getAttribute("style");
    const bodyBefore = body.getAttribute("style");

    const unlock = lockScroll(document);
    expect(root.style.overflow).toBe("hidden");
    expect(body.style.paddingRight).toBe("21px");
    unlock();

    expect(root.getAttribute("style")).toBe(rootBefore);
    expect(body.getAttribute("style")).toBe(bodyBefore);
    expect(body.style.getPropertyPriority("padding-right")).toBe("important");
  });

  it("keeps inline style changes made by others while locked", () => {
    setScrollbarWidth(15);
    root.style.overflow = "auto";
    const unlock = lockScroll(document);
    root.style.color = "red";
    body.style.margin = "0px";
    unlock();
    expect(root.style.overflow).toBe("auto");
    expect(root.style.getPropertyValue("--kimak-scrollbar-width")).toBe("");
    expect(root.style.color).toBe("red");
    expect(body.style.paddingRight).toBe("");
    expect(body.style.margin).toBe("0px");
  });

  it("keeps the page locked until the last of several nested locks is released", () => {
    setScrollbarWidth(15);
    const outer = lockScroll(document);
    const inner = lockScroll(document);
    expect(body.style.paddingRight).toBe("15px");

    outer();
    expect(root.style.overflow).toBe("hidden");
    expect(body.style.paddingRight).toBe("15px");

    inner();
    expect(root.style.overflow).toBe("");
    expect(body.style.paddingRight).toBe("");
  });

  it("does not stack compensation for nested locks", () => {
    setScrollbarWidth(15);
    const outer = lockScroll(document);
    // With overflow hidden the scrollbar is gone, so a second measurement would read 0.
    setScrollbarWidth(0);
    const inner = lockScroll(document);
    expect(body.style.paddingRight).toBe("15px");
    inner();
    outer();
  });

  it("releases each lock only once", () => {
    const outer = lockScroll(document);
    const inner = lockScroll(document);
    inner();
    inner();
    expect(root.style.overflow).toBe("hidden");
    outer();
    expect(root.style.overflow).toBe("");
  });

  it("counts locks per document", () => {
    const other = document.implementation.createHTMLDocument("other");
    const unlockOther = lockScroll(other);
    const unlock = lockScroll(document);
    unlockOther();
    expect(other.documentElement.style.overflow).toBe("");
    expect(root.style.overflow).toBe("hidden");
    unlock();
    expect(root.style.overflow).toBe("");
  });
});
