// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { focusFirst, getTabbables, trackFocusScope } from "./focus.js";

function render(html: string): HTMLElement {
  const container = document.createElement("div");
  container.tabIndex = -1;
  container.innerHTML = html;
  document.body.append(container);
  return container;
}

function ids(elements: HTMLElement[]): string[] {
  return elements.map((element) => element.id);
}

function byId(id: string): HTMLElement {
  const element = document.getElementById(id);
  if (!element) throw new Error(`missing #${id}`);
  return element;
}

function pressTab(shiftKey = false): KeyboardEvent {
  const event = new KeyboardEvent("keydown", {
    key: "Tab",
    shiftKey,
    bubbles: true,
    cancelable: true,
  });
  (document.activeElement ?? document.body).dispatchEvent(event);
  return event;
}

const cleanups: Array<() => void> = [];
function track(...args: Parameters<typeof trackFocusScope>): () => void {
  const release = trackFocusScope(...args);
  cleanups.push(release);
  return release;
}

afterEach(() => {
  while (cleanups.length > 0) cleanups.pop()?.();
  document.body.innerHTML = "";
});

describe("getTabbables", () => {
  it("returns native and tabindex-focusable elements in DOM order", () => {
    const container = render(`
      <a id="link" href="#">link</a>
      <a id="anchor-without-href">anchor</a>
      <button id="button">button</button>
      <input id="input" />
      <input id="hidden-input" type="hidden" />
      <select id="select"><option>a</option></select>
      <textarea id="textarea"></textarea>
      <div id="div">plain</div>
      <div id="tabindex" tabindex="0">tabindex</div>
      <span id="positive" tabindex="3">positive</span>
      <iframe id="iframe"></iframe>
    `);
    expect(ids(getTabbables(container))).toEqual([
      "link",
      "button",
      "input",
      "select",
      "textarea",
      "tabindex",
      "positive",
      "iframe",
    ]);
  });

  it("does not include the container itself", () => {
    const container = render(`<button id="inside">inside</button>`);
    container.tabIndex = 0;
    expect(ids(getTabbables(container))).toEqual(["inside"]);
  });

  it("skips negative tabindex, even on natively focusable elements", () => {
    const container = render(`
      <button id="minus" tabindex="-1">minus</button>
      <div id="div-minus" tabindex="-2">div</div>
      <button id="ok">ok</button>
    `);
    expect(ids(getTabbables(container))).toEqual(["ok"]);
  });

  it("skips natively disabled controls and controls in a disabled fieldset", () => {
    const container = render(`
      <button id="disabled" disabled>disabled</button>
      <input id="disabled-input" disabled />
      <button id="disabled-tabindex" disabled tabindex="0">disabled</button>
      <fieldset disabled>
        <legend><input id="in-legend" /></legend>
        <input id="in-fieldset" />
      </fieldset>
      <button id="enabled">enabled</button>
    `);
    expect(ids(getTabbables(container))).toEqual(["in-legend", "enabled"]);
  });

  it("skips inert elements and descendants of inert ancestors", () => {
    const container = render(`
      <button id="inert" inert>inert</button>
      <div inert><button id="inert-child">child</button></div>
      <button id="ok">ok</button>
    `);
    expect(ids(getTabbables(container))).toEqual(["ok"]);
  });

  it("skips elements hidden by attribute, display, or visibility", () => {
    const container = render(`
      <button id="hidden" hidden>hidden</button>
      <div hidden><button id="hidden-child">child</button></div>
      <div style="display: none"><button id="display-child">child</button></div>
      <button id="invisible" style="visibility: hidden">invisible</button>
      <div style="visibility: hidden"><button id="invisible-child">child</button></div>
      <button id="ok">ok</button>
    `);
    expect(ids(getTabbables(container))).toEqual(["ok"]);
  });

  it("skips elements inside a hidden ancestor of the container", () => {
    const wrapper = render(`<div id="inner"><button id="button">button</button></div>`);
    wrapper.hidden = true;
    expect(getTabbables(byId("inner"))).toEqual([]);
  });

  it("includes contenteditable elements but not contenteditable=false", () => {
    const container = render(`
      <div id="editable" contenteditable>edit</div>
      <div id="editable-true" contenteditable="true">edit</div>
      <div id="plain" contenteditable="false">plain</div>
    `);
    expect(ids(getTabbables(container))).toEqual(["editable", "editable-true"]);
  });

  it("includes the summary of a details element and hides the closed content", () => {
    const container = render(`
      <details>
        <summary id="summary">more</summary>
        <button id="closed-content">inside</button>
      </details>
      <details open>
        <summary id="open-summary">more</summary>
        <button id="open-content">inside</button>
      </details>
      <summary id="orphan">orphan</summary>
    `);
    expect(ids(getTabbables(container))).toEqual(["summary", "open-summary", "open-content"]);
  });

  it("includes media only when it shows controls", () => {
    const container = render(`
      <video id="video"></video>
      <video id="video-controls" controls></video>
      <audio id="audio-controls" controls></audio>
    `);
    expect(ids(getTabbables(container))).toEqual(["video-controls", "audio-controls"]);
  });

  it("keeps only the checked radio of a named group", () => {
    const container = render(`
      <input id="a1" type="radio" name="a" />
      <input id="a2" type="radio" name="a" checked />
      <input id="a3" type="radio" name="a" />
      <button id="button">button</button>
    `);
    expect(ids(getTabbables(container))).toEqual(["a2", "button"]);
  });

  it("keeps the first radio of a group with nothing checked", () => {
    const container = render(`
      <input id="b1" type="radio" name="b" disabled />
      <input id="b2" type="radio" name="b" />
      <input id="b3" type="radio" name="b" />
    `);
    expect(ids(getTabbables(container))).toEqual(["b2"]);
  });

  it("keeps unnamed radios and separates groups by form", () => {
    const container = render(`
      <input id="u1" type="radio" />
      <input id="u2" type="radio" />
      <form><input id="f1" type="radio" name="g" /><input id="f2" type="radio" name="g" /></form>
      <form><input id="h1" type="radio" name="g" /><input id="h2" type="radio" name="g" checked /></form>
    `);
    expect(ids(getTabbables(container))).toEqual(["u1", "u2", "f1", "h2"]);
  });
});

describe("focusFirst", () => {
  it("focuses the first tabbable element", () => {
    const container = render(`<span>text</span><button id="first">a</button><button>b</button>`);
    focusFirst(container);
    expect(document.activeElement).toBe(byId("first"));
  });

  it("focuses the container when nothing inside is tabbable", () => {
    const container = render(`<span>text</span>`);
    focusFirst(container);
    expect(document.activeElement).toBe(container);
  });
});

describe("trackFocusScope", () => {
  describe("initial focus", () => {
    it("focuses the first tabbable element by default", () => {
      const container = render(`<button id="first">a</button><button>b</button>`);
      track(container);
      expect(document.activeElement).toBe(byId("first"));
    });

    it("focuses the container when nothing inside is tabbable", () => {
      const container = render(`<p>text</p>`);
      track(container);
      expect(document.activeElement).toBe(container);
    });

    it("focuses an explicit element or the result of a function", () => {
      const container = render(`<button>a</button><button id="second">b</button>`);
      track(container, { initialFocus: byId("second") });
      expect(document.activeElement).toBe(byId("second"));

      const other = render(`<button>a</button><input id="field" />`);
      track(other, { initialFocus: () => byId("field") });
      expect(document.activeElement).toBe(byId("field"));
    });

    it("falls back to the default when the target is null", () => {
      const container = render(`<button id="first">a</button>`);
      track(container, { initialFocus: () => null });
      expect(document.activeElement).toBe(byId("first"));
    });

    it("leaves focus alone with initialFocus: false", () => {
      render(`<button id="trigger">trigger</button>`);
      byId("trigger").focus();
      const container = render(`<button>a</button>`);
      track(container, { initialFocus: false });
      expect(document.activeElement).toBe(byId("trigger"));
    });

    it("does not move focus that is already inside the container", () => {
      const container = render(`<button>a</button><button id="second">b</button>`);
      byId("second").focus();
      track(container);
      expect(document.activeElement).toBe(byId("second"));
    });
  });

  describe("return focus", () => {
    it("returns focus to the previously focused element on cleanup", () => {
      render(`<button id="trigger">trigger</button>`);
      byId("trigger").focus();
      const container = render(`<button id="inside">a</button>`);
      const release = track(container);
      expect(document.activeElement).toBe(byId("inside"));
      release();
      expect(document.activeElement).toBe(byId("trigger"));
    });

    it("returns focus when it fell to body because the content was removed", () => {
      render(`<button id="trigger">trigger</button>`);
      byId("trigger").focus();
      const container = render(`<button>a</button>`);
      const release = track(container);
      container.remove();
      expect(document.activeElement).toBe(document.body);
      release();
      expect(document.activeElement).toBe(byId("trigger"));
    });

    it("does not steal focus the user moved elsewhere", () => {
      render(`<button id="trigger">trigger</button><button id="elsewhere">x</button>`);
      byId("trigger").focus();
      const container = render(`<button>a</button>`);
      const release = track(container);
      byId("elsewhere").focus();
      release();
      expect(document.activeElement).toBe(byId("elsewhere"));
    });

    it("skips the return when the previous element left the document", () => {
      render(`<button id="trigger">trigger</button>`);
      const trigger = byId("trigger");
      trigger.focus();
      const container = render(`<button id="inside">a</button>`);
      const release = track(container);
      trigger.remove();
      release();
      expect(document.activeElement).toBe(byId("inside"));
    });

    it("skips the return with returnFocus: false", () => {
      render(`<button id="trigger">trigger</button>`);
      byId("trigger").focus();
      const container = render(`<button id="inside">a</button>`);
      track(container, { returnFocus: false })();
      expect(document.activeElement).toBe(byId("inside"));
    });

    it("focuses an explicit element or evaluates a function at cleanup time", () => {
      render(`<button id="trigger">trigger</button><button id="target">t</button>`);
      byId("trigger").focus();
      const container = render(`<button>a</button>`);
      track(container, { returnFocus: byId("target") })();
      expect(document.activeElement).toBe(byId("target"));

      let target: HTMLElement | null = null;
      const other = render(`<button>a</button>`);
      const release = track(other, { returnFocus: () => target });
      target = byId("trigger");
      release();
      expect(document.activeElement).toBe(byId("trigger"));
    });

    it("skips the return when the function returns null", () => {
      render(`<button id="trigger">trigger</button>`);
      byId("trigger").focus();
      const container = render(`<button id="inside">a</button>`);
      track(container, { returnFocus: () => null })();
      expect(document.activeElement).toBe(byId("inside"));
    });

    it("is idempotent", () => {
      render(`<button id="trigger">trigger</button><button id="elsewhere">x</button>`);
      byId("trigger").focus();
      const container = render(`<button>a</button>`);
      const release = track(container);
      release();
      byId("elsewhere").focus();
      release();
      expect(document.activeElement).toBe(byId("elsewhere"));
    });
  });

  describe("trap", () => {
    it("cycles from the last element to the first with Tab", () => {
      const container = render(
        `<button id="first">a</button><button>b</button><button id="last">c</button>`,
      );
      track(container, { trap: true });
      byId("last").focus();
      const event = pressTab();
      expect(event.defaultPrevented).toBe(true);
      expect(document.activeElement).toBe(byId("first"));
    });

    it("cycles from the first element to the last with Shift+Tab", () => {
      const container = render(
        `<button id="first">a</button><button>b</button><button id="last">c</button>`,
      );
      track(container, { trap: true });
      expect(document.activeElement).toBe(byId("first"));
      const event = pressTab(true);
      expect(event.defaultPrevented).toBe(true);
      expect(document.activeElement).toBe(byId("last"));
    });

    it("moves Shift+Tab from the container itself to the last element", () => {
      const container = render(`<button id="first">a</button><button id="last">b</button>`);
      track(container, { trap: true, initialFocus: container });
      expect(document.activeElement).toBe(container);
      pressTab(true);
      expect(document.activeElement).toBe(byId("last"));
    });

    it("lets the browser handle Tab between inner elements", () => {
      const container = render(`<button id="first">a</button><button id="last">b</button>`);
      track(container, { trap: true });
      const event = pressTab();
      expect(event.defaultPrevented).toBe(false);
      expect(document.activeElement).toBe(byId("first"));
    });

    it("keeps focus on the container when nothing inside is tabbable", () => {
      const container = render(`<p>text</p>`);
      track(container, { trap: true });
      const event = pressTab();
      expect(event.defaultPrevented).toBe(true);
      expect(document.activeElement).toBe(container);
      pressTab(true);
      expect(document.activeElement).toBe(container);
    });

    it("moves focus back to the last focused element inside when it leaves", () => {
      render(`<button id="outside">outside</button>`);
      const container = render(`<button>a</button><button id="second">b</button>`);
      track(container, { trap: true });
      byId("second").focus();
      byId("outside").focus();
      expect(document.activeElement).toBe(byId("second"));
    });

    it("refocuses the container when the focused element is removed", async () => {
      const container = render(`<button id="first">a</button><button>b</button>`);
      track(container, { trap: true });
      byId("first").remove();
      expect(document.activeElement).toBe(document.body);
      await Promise.resolve();
      expect(document.activeElement).toBe(container);
    });

    it("does not trap without trap: true", () => {
      render(`<button id="outside">outside</button>`);
      const container = render(`<button id="only">a</button>`);
      track(container);
      const event = pressTab();
      expect(event.defaultPrevented).toBe(false);
      byId("outside").focus();
      expect(document.activeElement).toBe(byId("outside"));
    });

    it("ignores Tab that another handler already handled", () => {
      const container = render(`<button id="first">a</button><button id="last">b</button>`);
      track(container, { trap: true });
      byId("last").focus();
      byId("last").addEventListener("keydown", (event) => event.preventDefault());
      pressTab();
      expect(document.activeElement).toBe(byId("last"));
    });

    it("stops trapping after cleanup", () => {
      render(`<button id="outside">outside</button>`);
      const container = render(`<button>a</button>`);
      const release = track(container, { trap: true, returnFocus: false });
      release();
      byId("outside").focus();
      expect(document.activeElement).toBe(byId("outside"));
    });
  });

  describe("stacking", () => {
    it("pauses a trapping scope while a newer scope is active", () => {
      const dialog = render(`<button id="dialog-trigger">open</button>`);
      track(dialog, { trap: true });
      expect(document.activeElement).toBe(byId("dialog-trigger"));

      // A popover portalled outside the dialog, opened from inside it.
      const popover = render(`<button id="popover-item">item</button>`);
      const releasePopover = track(popover);
      expect(document.activeElement).toBe(byId("popover-item"));

      releasePopover();
      expect(document.activeElement).toBe(byId("dialog-trigger"));
    });

    it("only the top trapping scope cycles Tab", () => {
      const outer = render(`<button id="outer-first">a</button><button>b</button>`);
      track(outer, { trap: true });
      const inner = render(`<button id="inner-first">c</button><button id="inner-last">d</button>`);
      track(inner, { trap: true });

      byId("inner-last").focus();
      pressTab();
      expect(document.activeElement).toBe(byId("inner-first"));
    });

    it("resumes the scope below on cleanup and pulls focus back inside", () => {
      render(`<button id="outside">outside</button>`);
      const dialog = render(`<button id="dialog-first">a</button>`);
      track(dialog, { trap: true });
      const popover = render(`<button>item</button>`);
      const releasePopover = track(popover, { returnFocus: false });

      byId("outside").focus();
      expect(document.activeElement).toBe(byId("outside"));

      releasePopover();
      expect(document.activeElement).toBe(byId("dialog-first"));

      byId("outside").focus();
      expect(document.activeElement).toBe(byId("dialog-first"));
    });

    it("keeps the newer scope in charge when an older one is released first", () => {
      render(`<button id="outside">outside</button>`);
      const first = render(`<button id="first-button">a</button>`);
      const releaseFirst = track(first, { trap: true, returnFocus: false });
      const second = render(`<button id="second-button">b</button>`);
      track(second, { trap: true });

      releaseFirst();
      expect(document.activeElement).toBe(byId("second-button"));
      byId("outside").focus();
      expect(document.activeElement).toBe(byId("second-button"));
    });
  });
});
