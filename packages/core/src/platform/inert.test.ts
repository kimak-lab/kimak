// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { markOthersInert } from "./inert.js";

function byId(id: string): HTMLElement {
  const element = document.getElementById(id);
  if (!element) throw new Error(`missing #${id}`);
  return element;
}

function isMarked(id: string): boolean {
  const element = byId(id);
  return element.hasAttribute("inert") && element.getAttribute("aria-hidden") === "true";
}

function isClean(id: string): boolean {
  const element = byId(id);
  return !element.hasAttribute("inert") && !element.hasAttribute("aria-hidden");
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("markOthersInert", () => {
  it("marks the siblings at every level from the layer up to body", () => {
    document.body.innerHTML = `
      <header id="header"></header>
      <main id="main">
        <nav id="nav"></nav>
        <section id="section">
          <p id="before"></p>
          <div id="layer"><button id="inside"></button></div>
          <p id="after"></p>
        </section>
      </main>
      <footer id="footer"></footer>
    `;
    const release = markOthersInert(byId("layer"));

    for (const id of ["header", "nav", "before", "after", "footer"]) {
      expect(isMarked(id), id).toBe(true);
    }
    for (const id of ["main", "section", "layer", "inside"]) {
      expect(isClean(id), id).toBe(true);
    }
    expect(document.body.hasAttribute("inert")).toBe(false);

    release();
    for (const id of ["header", "nav", "before", "after", "footer"]) {
      expect(isClean(id), id).toBe(true);
    }
  });

  it("skips script, style, link, template, and live regions", () => {
    document.body.innerHTML = `
      <script id="script"></script>
      <style id="style"></style>
      <link id="link" />
      <template id="template"></template>
      <div id="live" aria-live="polite"></div>
      <div id="other"></div>
      <div id="layer"></div>
    `;
    const release = markOthersInert(byId("layer"));
    for (const id of ["script", "style", "link", "template", "live"]) {
      expect(isClean(id), id).toBe(true);
    }
    expect(isMarked("other")).toBe(true);
    release();
  });

  it("does not affect elements added after the call", () => {
    document.body.innerHTML = `<div id="app"></div><div id="layer"></div>`;
    const release = markOthersInert(byId("layer"));
    const portal = document.createElement("div");
    portal.id = "portal";
    document.body.append(portal);
    expect(isClean("portal")).toBe(true);
    release();
    expect(isClean("app")).toBe(true);
  });

  it("restores pre-existing inert and aria-hidden values", () => {
    document.body.innerHTML = `
      <div id="already-inert" inert></div>
      <div id="aria-false" aria-hidden="false"></div>
      <div id="aria-true" aria-hidden="true"></div>
      <div id="layer"></div>
    `;
    const release = markOthersInert(byId("layer"));
    expect(isMarked("already-inert")).toBe(true);
    expect(isMarked("aria-false")).toBe(true);
    expect(isMarked("aria-true")).toBe(true);

    release();
    expect(byId("already-inert").getAttribute("inert")).toBe("");
    expect(byId("already-inert").hasAttribute("aria-hidden")).toBe(false);
    expect(byId("aria-false").getAttribute("aria-hidden")).toBe("false");
    expect(byId("aria-false").hasAttribute("inert")).toBe(false);
    expect(byId("aria-true").getAttribute("aria-hidden")).toBe("true");
    expect(byId("aria-true").hasAttribute("inert")).toBe(false);
  });

  it("keeps shared marks until the last nested holder releases them", () => {
    document.body.innerHTML = `
      <div id="app" aria-hidden="false"></div>
      <div id="outer-layer"></div>
      <div id="inner-layer"></div>
    `;
    const releaseOuter = markOthersInert(byId("outer-layer"));
    expect(isMarked("app")).toBe(true);
    expect(isMarked("inner-layer")).toBe(true);

    const releaseInner = markOthersInert(byId("inner-layer"));
    expect(isMarked("outer-layer")).toBe(true);

    releaseOuter();
    expect(isMarked("app")).toBe(true);
    expect(isMarked("outer-layer")).toBe(true);
    expect(isClean("inner-layer")).toBe(true);

    releaseInner();
    expect(isClean("outer-layer")).toBe(true);
    expect(byId("app").getAttribute("aria-hidden")).toBe("false");
    expect(byId("app").hasAttribute("inert")).toBe(false);
  });

  it("releases each call only once", () => {
    document.body.innerHTML = `<div id="app"></div><div id="first"></div><div id="second"></div>`;
    const releaseFirst = markOthersInert(byId("first"));
    const releaseSecond = markOthersInert(byId("second"));
    releaseFirst();
    releaseFirst();
    expect(isMarked("app")).toBe(true);
    releaseSecond();
    expect(isClean("app")).toBe(true);
  });

  it("does nothing for a layer outside the document body", () => {
    document.body.innerHTML = `<div id="app"></div>`;
    const detached = document.createElement("div");
    const release = markOthersInert(detached);
    expect(isClean("app")).toBe(true);
    release();
  });
});
