// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { resetDismissStack } from "../platform/dismiss.js";
import {
  hover,
  pointer,
  pressKey,
  rect,
  type DropdownMenuHarness,
} from "../dropdown-menu/__fixtures__/dropdown-menu.harness.js";
import { identityPropTypes } from "../normalize.js";
import { connectContextMenu } from "./context-menu.connect.js";
import {
  contextMenu,
  mountContextMenu,
  press,
  rightClick,
  type ContextMenuHarnessOptions,
} from "./__fixtures__/context-menu.harness.js";

let mounted: DropdownMenuHarness | null = null;

function mount(options: ContextMenuHarnessOptions = {}): DropdownMenuHarness {
  mounted = mountContextMenu(options);
  return mounted;
}

/** The area, which the harness always renders. */
function areaOf(menu: DropdownMenuHarness): HTMLElement {
  if (!menu.trigger) throw new Error("The harness has no area");
  return menu.trigger;
}

const active = () => document.activeElement;
const transform = (menu: DropdownMenuHarness) => menu.positioner()?.style.transform;

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  mounted?.destroy();
  mounted = null;
  resetDismissStack();
  vi.runOnlyPendingTimers();
  vi.useRealTimers();
  document.body.innerHTML = "";
  document.body.removeAttribute("style");
  document.documentElement.removeAttribute("style");
});

describe("trackContextMenu: opening at the pointer", () => {
  it("opens at the pointer on a contextmenu event and prevents the browser's menu", () => {
    const menu = mount();
    const event = rightClick(areaOf(menu), { x: 40, y: 50 });
    expect(event.defaultPrevented).toBe(true);
    expect(menu.isOpen()).toBe(true);
    expect(menu.content()?.getAttribute("role")).toBe("menu");
    expect(menu.content()?.getAttribute("data-scope")).toBe("context-menu");
  });

  it("puts the top start corner of the menu on the point", () => {
    const menu = mount();
    rightClick(areaOf(menu), { x: 40, y: 50 });
    expect(menu.service.getSnapshot().context.position).toMatchObject({
      x: 40,
      y: 50,
      side: "bottom",
      align: "start",
      anchorWidth: 0,
      anchorHeight: 0,
    });
    expect(transform(menu)).toBe("translate3d(40px, 50px, 0)");
  });

  it("flips and shifts to stay on screen", () => {
    const menu = mount({ contentBox: { x: 0, y: 0, width: 200, height: 300 } });
    // The jsdom viewport is 1024 x 768.
    rightClick(areaOf(menu), { x: 1000, y: 700 });
    const position = menu.service.getSnapshot().context.position;
    expect(position?.side).toBe("top");
    expect(position?.x).toBeLessThanOrEqual(1024 - 200 - 8);
  });

  it("focuses the content with nothing highlighted", () => {
    const menu = mount();
    rightClick(areaOf(menu), { x: 40, y: 50 });
    expect(active()).toBe(menu.content());
    expect(menu.highlighted()).toEqual([]);
  });

  it("opens with the primary button and no pointer press for Ctrl + click on the same event", () => {
    const menu = mount();
    contextMenu(areaOf(menu), { x: 30, y: 60, ctrlKey: true });
    expect(menu.isOpen()).toBe(true);
    expect(transform(menu)).toBe("translate3d(30px, 60px, 0)");
  });

  it("reports one open change", () => {
    const onOpenChange = vi.fn();
    const menu = mount({ props: { onOpenChange } });
    rightClick(areaOf(menu), { x: 40, y: 50 });
    expect(onOpenChange).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenCalledWith(true);
  });

  it("sets data-state on the area and does not focus it", () => {
    const menu = mount();
    const area = areaOf(menu);
    expect(area.getAttribute("data-state")).toBe("closed");
    area.focus();
    rightClick(area, { x: 40, y: 50 });
    expect(area.getAttribute("data-state")).toBe("open");
    expect(active()).not.toBe(area);
    expect(area.hasAttribute("tabindex")).toBe(false);
  });
});

describe("trackContextMenu: moving while open", () => {
  it("moves the open menu to the next contextmenu and reports nothing", () => {
    const onOpenChange = vi.fn();
    const menu = mount({ props: { onOpenChange } });
    rightClick(areaOf(menu), { x: 40, y: 50 });
    const content = menu.content();
    rightClick(areaOf(menu), { x: 200, y: 300 });
    expect(menu.isOpen()).toBe(true);
    expect(menu.content()).toBe(content);
    expect(transform(menu)).toBe("translate3d(200px, 300px, 0)");
    expect(onOpenChange).toHaveBeenCalledTimes(1);
  });

  it("does not close and reopen the menu on a secondary press on the area", () => {
    const onOpenChange = vi.fn();
    const menu = mount({ props: { onOpenChange } });
    rightClick(areaOf(menu), { x: 40, y: 50 });
    press("pointerdown", areaOf(menu), { button: 2, buttons: 2, x: 200, y: 300 });
    expect(menu.isOpen()).toBe(true);
    contextMenu(areaOf(menu), { button: 2, x: 200, y: 300 });
    expect(menu.isOpen()).toBe(true);
    expect(onOpenChange.mock.calls).toEqual([[true]]);
  });

  it("focuses the content again and clears the highlight when it moves", () => {
    const menu = mount();
    rightClick(areaOf(menu), { x: 40, y: 50 });
    pressKey("ArrowDown");
    expect(menu.highlighted()).toEqual(["copy"]);
    // The press that moves the menu takes focus away from it.
    (active() as HTMLElement).blur();
    rightClick(areaOf(menu), { x: 200, y: 300 });
    expect(active()).toBe(menu.content());
    expect(menu.highlighted()).toEqual([]);
  });

  it("closes an open submenu when the menu moves", () => {
    const menu = mount();
    rightClick(areaOf(menu), { x: 40, y: 50 });
    menu.item("more:sub-trigger").focus();
    pressKey("ArrowRight");
    expect(menu.sub("more").isOpen()).toBe(true);
    rightClick(areaOf(menu), { x: 200, y: 300 });
    expect(menu.sub("more").isOpen()).toBe(false);
    expect(menu.isOpen()).toBe(true);
  });

  it("closes the submenu but not the menu on a secondary press on the area", () => {
    const menu = mount();
    rightClick(areaOf(menu), { x: 40, y: 50 });
    menu.item("more:sub-trigger").focus();
    pressKey("ArrowRight");
    press("pointerdown", areaOf(menu), { button: 2, buttons: 2 });
    expect(menu.sub("more").isOpen()).toBe(false);
    expect(menu.isOpen()).toBe(true);
  });

  it("closes on a primary press on the area, which is outside the menu", () => {
    const onOpenChange = vi.fn();
    const menu = mount({ props: { onOpenChange } });
    rightClick(areaOf(menu), { x: 40, y: 50 });
    press("pointerdown", areaOf(menu), { button: 0, buttons: 1 });
    expect(menu.isOpen()).toBe(false);
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
  });

  it("closes on a press outside the area", () => {
    const menu = mount();
    rightClick(areaOf(menu), { x: 40, y: 50 });
    pointer("pointerdown", document.body);
    expect(menu.isOpen()).toBe(false);
  });

  it("closes on a secondary press outside the area", () => {
    const menu = mount();
    rightClick(areaOf(menu), { x: 40, y: 50 });
    press("pointerdown", document.body, { button: 2, buttons: 2 });
    expect(menu.isOpen()).toBe(false);
  });

  it("stops exempting the area after the menu closed", () => {
    const menu = mount();
    rightClick(areaOf(menu), { x: 40, y: 50 });
    menu.api().setOpen(false);
    press("pointerdown", areaOf(menu), { button: 2, buttons: 2 });
    expect(menu.isOpen()).toBe(false);
    expect(menu.service.getSnapshot().context.anchorPoint).toBeNull();
  });
});

describe("trackContextMenu: a contextmenu from the keyboard", () => {
  it("opens at the center of the area when the event has no coordinates", () => {
    const menu = mount({ triggerBox: { x: 100, y: 100, width: 80, height: 30 } });
    const event = contextMenu(areaOf(menu));
    expect(event.defaultPrevented).toBe(true);
    expect(menu.service.getSnapshot().context.anchorPoint).toEqual({ x: 140, y: 115 });
  });

  it("opens at the center of the focused element inside the area", () => {
    const menu = mount();
    const field = document.createElement("input");
    field.getBoundingClientRect = () => rect({ x: 300, y: 400, width: 100, height: 20 });
    areaOf(menu).append(field);
    field.focus();
    contextMenu(field);
    expect(menu.service.getSnapshot().context.anchorPoint).toEqual({ x: 350, y: 410 });
  });

  it("opens at the center of the area when the event comes from an element that has no focus", () => {
    const menu = mount();
    const child = document.createElement("span");
    child.getBoundingClientRect = () => rect({ x: 300, y: 400, width: 100, height: 20 });
    areaOf(menu).append(child);
    contextMenu(child);
    expect(menu.service.getSnapshot().context.anchorPoint).toEqual({ x: 140, y: 115 });
  });

  it("does not take coordinates for a pointer when the primary button sent them", () => {
    const menu = mount();
    contextMenu(areaOf(menu), { x: 500, y: 600, button: 0 });
    expect(menu.service.getSnapshot().context.anchorPoint).toEqual({ x: 140, y: 115 });
  });

  it("highlights nothing and focuses the content", () => {
    const menu = mount();
    contextMenu(areaOf(menu));
    expect(active()).toBe(menu.content());
    expect(menu.highlighted()).toEqual([]);
  });

  it("moves an open menu to the center of the area", () => {
    const menu = mount();
    rightClick(areaOf(menu), { x: 500, y: 600 });
    contextMenu(areaOf(menu));
    expect(menu.service.getSnapshot().context.anchorPoint).toEqual({ x: 140, y: 115 });
  });
});

describe("trackContextMenu: a long press", () => {
  const touch = (init: { x?: number; y?: number; pointerId?: number } = {}) => ({
    pointerType: "touch",
    ...init,
  });

  it("opens after 700 ms at the press point", () => {
    const menu = mount();
    press("pointerdown", areaOf(menu), touch({ x: 60, y: 70 }));
    vi.advanceTimersByTime(699);
    expect(menu.isOpen()).toBe(false);
    vi.advanceTimersByTime(1);
    expect(menu.isOpen()).toBe(true);
    expect(transform(menu)).toBe("translate3d(60px, 70px, 0)");
    expect(active()).toBe(menu.content());
  });

  it("opens for a pen", () => {
    const menu = mount();
    press("pointerdown", areaOf(menu), { pointerType: "pen", x: 60, y: 70 });
    vi.advanceTimersByTime(700);
    expect(menu.isOpen()).toBe(true);
  });

  it("opens at the point of the press, not where the pointer moved to within the tolerance", () => {
    const menu = mount();
    press("pointerdown", areaOf(menu), touch({ x: 60, y: 70 }));
    press("pointermove", areaOf(menu), touch({ x: 66, y: 78 }));
    vi.advanceTimersByTime(700);
    expect(transform(menu)).toBe("translate3d(60px, 70px, 0)");
  });

  it("is cancelled by a move of more than 10 px", () => {
    const menu = mount();
    press("pointerdown", areaOf(menu), touch({ x: 60, y: 70 }));
    press("pointermove", areaOf(menu), touch({ x: 60, y: 81 }));
    vi.advanceTimersByTime(2000);
    expect(menu.isOpen()).toBe(false);
  });

  it("is not cancelled by a move of 10 px", () => {
    const menu = mount();
    press("pointerdown", areaOf(menu), touch({ x: 60, y: 70 }));
    press("pointermove", areaOf(menu), touch({ x: 70, y: 70 }));
    vi.advanceTimersByTime(700);
    expect(menu.isOpen()).toBe(true);
  });

  it("is cancelled by pointerup", () => {
    const menu = mount();
    press("pointerdown", areaOf(menu), touch());
    vi.advanceTimersByTime(300);
    press("pointerup", areaOf(menu), touch());
    vi.advanceTimersByTime(2000);
    expect(menu.isOpen()).toBe(false);
  });

  it("is cancelled by pointercancel", () => {
    const menu = mount();
    press("pointerdown", areaOf(menu), touch());
    press("pointercancel", areaOf(menu), touch());
    vi.advanceTimersByTime(2000);
    expect(menu.isOpen()).toBe(false);
  });

  it("is cancelled by a native contextmenu, which opens the menu once", () => {
    const onOpenChange = vi.fn();
    const menu = mount({ props: { onOpenChange } });
    press("pointerdown", areaOf(menu), touch({ x: 60, y: 70 }));
    vi.advanceTimersByTime(500);
    const event = contextMenu(areaOf(menu), { x: 61, y: 71 });
    expect(event.defaultPrevented).toBe(true);
    expect(menu.isOpen()).toBe(true);
    expect(transform(menu)).toBe("translate3d(61px, 71px, 0)");
    vi.advanceTimersByTime(2000);
    expect(onOpenChange.mock.calls).toEqual([[true]]);
    expect(transform(menu)).toBe("translate3d(61px, 71px, 0)");
  });

  it("is cancelled by a second finger", () => {
    const menu = mount();
    press("pointerdown", areaOf(menu), touch({ pointerId: 1 }));
    press("pointerdown", areaOf(menu), touch({ pointerId: 2 }));
    vi.advanceTimersByTime(2000);
    expect(menu.isOpen()).toBe(false);
  });

  it("ignores the move and the end of another pointer", () => {
    const menu = mount();
    press("pointerdown", areaOf(menu), touch({ x: 60, y: 70, pointerId: 1 }));
    press("pointermove", areaOf(menu), touch({ x: 400, y: 400, pointerId: 2 }));
    press("pointerup", areaOf(menu), touch({ pointerId: 2 }));
    vi.advanceTimersByTime(700);
    expect(menu.isOpen()).toBe(true);
  });

  it("does not start for a mouse", () => {
    const menu = mount();
    press("pointerdown", areaOf(menu), { pointerType: "mouse", x: 60, y: 70 });
    expect(vi.getTimerCount()).toBe(0);
    vi.advanceTimersByTime(2000);
    expect(menu.isOpen()).toBe(false);
  });

  it("does not start while a pen holds its secondary button", () => {
    const menu = mount();
    press("pointerdown", areaOf(menu), { pointerType: "pen", buttons: 2 });
    expect(vi.getTimerCount()).toBe(0);
  });

  it("opens the menu again after it was moved by a long press", () => {
    const menu = mount();
    rightClick(areaOf(menu), { x: 10, y: 10 });
    press("pointerdown", areaOf(menu), touch({ x: 300, y: 200 }));
    vi.advanceTimersByTime(700);
    expect(transform(menu)).toBe("translate3d(300px, 200px, 0)");
  });
});

describe("trackContextMenu: scrolling to the entry", () => {
  it("scrolls the entry item into view again once the menu has its measured size", async () => {
    const calls: Array<{ item: Element; height: string }> = [];
    Element.prototype.scrollIntoView = function (this: Element) {
      const positioner = this.closest<HTMLElement>('[data-slot="positioner"]');
      calls.push({
        item: this,
        height: positioner?.style.getPropertyValue("--kimak-available-height") ?? "",
      });
    };
    try {
      const menu = mount();
      menu.service.send({ type: "OPEN", entry: "last", point: { x: 40, y: 50 } });
      await Promise.resolve();
      expect(menu.highlighted()).toEqual(["delete"]);
      // Focus scrolls natively, which jsdom does not do and the spy does not see. The one call is
      // ours, and it comes after the position was written onto the positioner.
      expect(calls.map((call) => call.item)).toEqual([menu.item("delete")]);
      expect(calls[0]?.height).toBe(
        `${menu.service.getSnapshot().context.position?.availableHeight}px`,
      );
    } finally {
      delete (Element.prototype as { scrollIntoView?: unknown }).scrollIntoView;
    }
  });
});

describe("trackContextMenu: a disabled area", () => {
  it("opens nothing and leaves the browser's menu alone", () => {
    const onOpenChange = vi.fn();
    const menu = mount({ triggerDisabled: true, props: { onOpenChange } });
    const event = rightClick(areaOf(menu), { x: 40, y: 50 });
    expect(event.defaultPrevented).toBe(false);
    expect(menu.isOpen()).toBe(false);
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(areaOf(menu).hasAttribute("data-disabled")).toBe(true);
  });

  it("starts no long press", () => {
    const menu = mount({ triggerDisabled: true });
    press("pointerdown", areaOf(menu), { pointerType: "touch", x: 60, y: 70 });
    expect(vi.getTimerCount()).toBe(0);
    vi.advanceTimersByTime(2000);
    expect(menu.isOpen()).toBe(false);
  });
});

describe("trackContextMenu: events that are not the area's", () => {
  it("ignores a contextmenu on the menu's own content and keeps the browser's menu out of it", () => {
    const onOpenChange = vi.fn();
    const menu = mount({ props: { onOpenChange } });
    rightClick(areaOf(menu), { x: 40, y: 50 });
    const event = contextMenu(menu.item("copy"), { x: 300, y: 300, button: 2 });
    expect(event.defaultPrevented).toBe(true);
    expect(transform(menu)).toBe("translate3d(40px, 50px, 0)");
    expect(onOpenChange).toHaveBeenCalledTimes(1);
  });

  it("ignores a contextmenu that bubbles to the area through the component tree", () => {
    const menu = mount();
    rightClick(areaOf(menu), { x: 40, y: 50 });
    const { onContextMenu } = connectContextMenu(menu.service, identityPropTypes).getTriggerProps();
    const preventDefault = vi.fn();
    // React bubbles the event of the portalled content through the area: its target is the menu.
    (onContextMenu as (event: unknown) => void)({
      currentTarget: areaOf(menu),
      target: menu.item("copy"),
      clientX: 300,
      clientY: 300,
      button: 2,
      preventDefault,
    });
    expect(preventDefault).not.toHaveBeenCalled();
    expect(transform(menu)).toBe("translate3d(40px, 50px, 0)");
  });

  it("ignores a contextmenu on the content of a submenu", () => {
    const menu = mount();
    rightClick(areaOf(menu), { x: 40, y: 50 });
    menu.item("more:sub-trigger").focus();
    pressKey("ArrowRight");
    const event = contextMenu(menu.item("save-as"), { x: 300, y: 300, button: 2 });
    expect(event.defaultPrevented).toBe(true);
    expect(menu.isOpen()).toBe(true);
    expect(menu.sub("more").isOpen()).toBe(true);
    expect(transform(menu)).toBe("translate3d(40px, 50px, 0)");
  });

  it("ignores a contextmenu that an inner handler already handled", () => {
    const menu = mount();
    const inner = document.createElement("div");
    areaOf(menu).append(inner);
    inner.addEventListener("contextmenu", (event) => {
      event.preventDefault();
    });
    contextMenu(inner, { x: 40, y: 50, button: 2 });
    expect(menu.isOpen()).toBe(false);
  });

  it("opens from a contextmenu on an element inside the area", () => {
    const menu = mount();
    const inner = document.createElement("div");
    areaOf(menu).append(inner);
    contextMenu(inner, { x: 40, y: 50, button: 2 });
    expect(transform(menu)).toBe("translate3d(40px, 50px, 0)");
  });
});

describe("trackContextMenu: focus", () => {
  it("returns focus to the element that had it before the menu opened, and never focuses the area", () => {
    const outside = document.createElement("button");
    document.body.append(outside);
    const menu = mount();
    const focused: Array<Element | null> = [];
    areaOf(menu).addEventListener("focus", () => focused.push(active()));
    outside.focus();
    rightClick(areaOf(menu), { x: 40, y: 50 });
    pressKey("ArrowDown");
    expect(menu.highlighted()).toEqual(["copy"]);
    pressKey("Escape");
    expect(menu.isOpen()).toBe(false);
    expect(active()).toBe(outside);
    expect(focused).toEqual([]);
  });

  it("returns focus to the element that had it after an item is activated", () => {
    const outside = document.createElement("button");
    document.body.append(outside);
    const menu = mount();
    outside.focus();
    rightClick(areaOf(menu), { x: 40, y: 50 });
    pressKey("ArrowDown");
    pressKey("Enter");
    expect(menu.isOpen()).toBe(false);
    expect(active()).toBe(outside);
  });

  it("returns focus to the element that had it when Tab closes the menu", () => {
    const outside = document.createElement("button");
    document.body.append(outside);
    const menu = mount();
    outside.focus();
    rightClick(areaOf(menu), { x: 40, y: 50 });
    pressKey("Tab");
    expect(menu.isOpen()).toBe(false);
    expect(active()).toBe(outside);
  });

  it("does not label the content by a trigger, whether or not the area is rendered", () => {
    const menu = mount();
    rightClick(areaOf(menu), { x: 40, y: 50 });
    expect(menu.content()?.hasAttribute("aria-labelledby")).toBe(false);
    expect(menu.content()?.hasAttribute("aria-label")).toBe(false);
  });
});

describe("trackContextMenu: modal", () => {
  it("locks the page scroll and makes the rest of the page inert by default", () => {
    const menu = mount();
    rightClick(areaOf(menu), { x: 40, y: 50 });
    expect(document.documentElement.style.overflow).toBe("hidden");
    expect(areaOf(menu).hasAttribute("inert") || areaOf(menu).closest("[inert]")).toBeTruthy();
    menu.api().setOpen(false);
    expect(document.documentElement.style.overflow).toBe("");
    expect(document.querySelectorAll("[inert]")).toHaveLength(0);
  });

  it("leaves the page interactive with modal false", () => {
    const menu = mount({ props: { modal: false } });
    rightClick(areaOf(menu), { x: 40, y: 50 });
    expect(document.documentElement.style.overflow).toBe("");
    expect(document.querySelectorAll("[inert]")).toHaveLength(0);
  });
});

describe("trackContextMenu: the items of the dropdown menu", () => {
  it("moves the highlight with the arrow keys, skipping disabled items", () => {
    const menu = mount();
    rightClick(areaOf(menu), { x: 40, y: 50 });
    pressKey("ArrowDown");
    expect(menu.highlighted()).toEqual(["copy"]);
    pressKey("ArrowDown");
    expect(menu.highlighted()).toEqual(["paste"]);
    pressKey("ArrowUp");
    pressKey("End");
    expect(menu.highlighted()).toEqual(["delete"]);
  });

  it("activates an item and closes the menu", () => {
    const onOpenChange = vi.fn();
    const menu = mount({ props: { onOpenChange } });
    const onClick = vi.fn();
    rightClick(areaOf(menu), { x: 40, y: 50 });
    menu.item("copy").addEventListener("click", onClick);
    menu.item("copy").click();
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(menu.isOpen()).toBe(false);
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
  });

  it("highlights the item that typeahead matches", () => {
    const menu = mount();
    rightClick(areaOf(menu), { x: 40, y: 50 });
    pressKey("p");
    expect(menu.highlighted()).toEqual(["paste"]);
  });

  it("opens a submenu with the arrow key and closes it with Escape, leaving the menu open", () => {
    const menu = mount();
    rightClick(areaOf(menu), { x: 40, y: 50 });
    menu.item("more:sub-trigger").focus();
    pressKey("ArrowRight");
    expect(menu.sub("more").isOpen()).toBe(true);
    expect(active()).toBe(menu.item("save-as"));
    pressKey("Escape");
    expect(menu.sub("more").isOpen()).toBe(false);
    expect(menu.isOpen()).toBe(true);
    expect(active()).toBe(menu.item("more:sub-trigger"));
  });

  it("opens a submenu on hover", () => {
    const menu = mount();
    rightClick(areaOf(menu), { x: 40, y: 50 });
    hover(menu.item("more:sub-trigger"));
    vi.advanceTimersByTime(100);
    expect(menu.sub("more").isOpen()).toBe(true);
    expect(menu.sub("more").content()?.getAttribute("data-scope")).toBe("context-menu");
  });

  it("closes the whole menu when an item of a submenu is activated", () => {
    const menu = mount();
    rightClick(areaOf(menu), { x: 40, y: 50 });
    menu.item("more:sub-trigger").focus();
    pressKey("ArrowRight");
    menu.item("save-as").click();
    expect(menu.isOpen()).toBe(false);
    expect(menu.sub("more").isOpen()).toBe(false);
  });
});

describe("trackContextMenu: while closing", () => {
  it("does not take focus back into a closing menu when the pointer leaves the item that was clicked", () => {
    const opener = document.createElement("button");
    document.body.append(opener);
    const menu = mount({ keepMounted: true });
    opener.focus();
    rightClick(areaOf(menu), { x: 40, y: 50 });
    const item = menu.item("paste");
    hover(item);
    item.click();
    expect(menu.isOpen()).toBe(false);
    expect(menu.content()).not.toBeNull();
    expect(active()).toBe(opener);
    pointer("pointermove", item);
    pointer("pointerleave", item);
    expect(active()).toBe(opener);
    expect(menu.service.getSnapshot().context.highlightedId).toBeNull();
  });

  it("opens a fresh menu on a contextmenu event during the exit animation", () => {
    const menu = mount({ keepMounted: true });
    rightClick(areaOf(menu), { x: 40, y: 50 });
    menu.item("paste").click();
    expect(menu.isOpen()).toBe(false);
    expect(menu.content()).not.toBeNull();
    rightClick(areaOf(menu), { x: 80, y: 90 });
    expect(menu.isOpen()).toBe(true);
    expect(menu.service.getSnapshot().context.anchorPoint).toEqual({ x: 80, y: 90 });
    expect(active()).toBe(menu.content());
    hover(menu.item("copy"));
    expect(menu.highlighted()).toEqual(["copy"]);
  });
});

describe("trackContextMenu: cleanup", () => {
  it("leaves no listeners, inert marks, or scroll lock behind", () => {
    const registrations = new Set<string>();
    const key = (target: string, type: string, options: unknown) =>
      `${target}:${type}:${String(typeof options === "object" ? (options as { capture?: boolean } | null)?.capture : options)}`;
    const watch = (target: EventTarget, name: string) => {
      const add = target.addEventListener.bind(target);
      const remove = target.removeEventListener.bind(target);
      vi.spyOn(target, "addEventListener").mockImplementation(((
        type: string,
        listener: EventListener,
        options?: AddEventListenerOptions | boolean,
      ) => {
        registrations.add(key(name, type, options));
        add(type, listener, options);
      }) as typeof target.addEventListener);
      vi.spyOn(target, "removeEventListener").mockImplementation(((
        type: string,
        listener: EventListener,
        options?: EventListenerOptions | boolean,
      ) => {
        registrations.delete(key(name, type, options));
        remove(type, listener, options);
      }) as typeof target.removeEventListener);
    };
    watch(document, "document");
    watch(window, "window");
    const menu = mount();
    rightClick(areaOf(menu), { x: 40, y: 50 });
    menu.item("more:sub-trigger").focus();
    pressKey("ArrowRight");
    expect(menu.sub("more").isOpen()).toBe(true);
    expect(registrations.has("window:pointerdown:true")).toBe(true);
    menu.api().setOpen(false);
    expect([...registrations]).toEqual([]);
    expect(document.querySelectorAll("[inert]")).toHaveLength(0);
    expect(document.documentElement.style.overflow).toBe("");
    vi.restoreAllMocks();
  });

  it("leaves no timer behind once a long press ends", () => {
    const menu = mount();
    press("pointerdown", areaOf(menu), { pointerType: "touch" });
    expect(vi.getTimerCount()).toBe(1);
    press("pointerup", areaOf(menu), { pointerType: "touch" });
    expect(vi.getTimerCount()).toBe(0);
  });

  it("drops a running long press when the area unmounts", async () => {
    const menu = mount();
    press("pointerdown", areaOf(menu), { pointerType: "touch" });
    expect(vi.getTimerCount()).toBe(1);
    menu.destroy();
    mounted = null;
    await Promise.resolve();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("drops the menu's effects when it unmounts while open", () => {
    const menu = mount();
    rightClick(areaOf(menu), { x: 40, y: 50 });
    menu.destroy();
    mounted = null;
    expect(document.querySelectorAll("[inert]")).toHaveLength(0);
    expect(document.documentElement.style.overflow).toBe("");
  });
});
