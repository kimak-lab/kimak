// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { dropdownMenuSpec } from "@kimak/spec";
import { resetDismissStack } from "../platform/dismiss.js";
import {
  createMenuNodes,
  hover,
  mountDropdownMenu,
  openWithKey,
  openWithPointer,
  pointer,
  pressKey,
  rect,
  type DropdownMenuHarness,
  type HarnessOptions,
  type MenuNode,
} from "./__fixtures__/dropdown-menu.harness.js";

let mounted: DropdownMenuHarness | null = null;

function mount(options: HarnessOptions = {}): DropdownMenuHarness {
  mounted = mountDropdownMenu(options);
  return mounted;
}

const active = () => document.activeElement;

/** Opens the menu with the keyboard and the "More" submenu with ArrowRight. */
function openSubmenuWithKey(menu: DropdownMenuHarness): void {
  openWithKey(menu);
  menu.item("more:sub-trigger").focus();
  pressKey("ArrowRight");
}

/** Opens the "More" submenu the way a mouse does: it rests on the sub trigger for a moment. */
function openSubmenuWithPointer(menu: DropdownMenuHarness): void {
  openWithPointer(menu);
  hover(menu.item("more:sub-trigger"));
  vi.advanceTimersByTime(100);
}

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

describe("submenu: scrolling to the entry", () => {
  it("scrolls the first item of a submenu opened with the keys into view again once it has its measured size", async () => {
    const calls: Array<{ item: Element; height: string }> = [];
    Element.prototype.scrollIntoView = function (this: Element) {
      const positioner = this.closest<HTMLElement>('[data-slot="sub-positioner"]');
      calls.push({
        item: this,
        height: positioner?.style.getPropertyValue("--kimak-available-height") ?? "",
      });
    };
    try {
      const menu = mount();
      openSubmenuWithKey(menu);
      await Promise.resolve();
      const sub = menu.sub("more");
      expect(sub.isOpen()).toBe(true);
      expect(active()).toBe(menu.item("save-as"));
      const inSub = calls.filter((call) => sub.content()?.contains(call.item));
      // Focus scrolls natively, which jsdom does not do and the spy does not see. The one call is
      // ours, and it comes after the position was written onto the submenu's positioner.
      expect(inSub.map((call) => call.item)).toEqual([menu.item("save-as")]);
      expect(inSub[0]?.height).toBe(
        `${sub.service.getSnapshot().context.position?.availableHeight}px`,
      );
    } finally {
      delete (Element.prototype as { scrollIntoView?: unknown }).scrollIntoView;
    }
  });
});

describe("submenu: opening", () => {
  it("opens after 100 ms of the pointer on the sub trigger and highlights the trigger", () => {
    const menu = mount();
    openWithPointer(menu);
    hover(menu.item("more:sub-trigger"));
    expect(menu.highlighted()).toEqual(["more:sub-trigger"]);
    vi.advanceTimersByTime(99);
    expect(menu.sub("more").isOpen()).toBe(false);
    vi.advanceTimersByTime(1);
    expect(menu.sub("more").isOpen()).toBe(true);
    // Focus stays on the sub trigger: the pointer opened it.
    expect(active()).toBe(menu.item("more:sub-trigger"));
    expect(menu.sub("more").content()).not.toBeNull();
    expect(menu.highlighted()).toEqual(["more:sub-trigger"]);
  });

  it("does not open when the pointer leaves the sub trigger before the delay", () => {
    const menu = mount();
    openWithPointer(menu);
    hover(menu.item("more:sub-trigger"));
    vi.advanceTimersByTime(50);
    pointer("pointerleave", menu.item("more:sub-trigger"));
    vi.advanceTimersByTime(500);
    expect(menu.sub("more").isOpen()).toBe(false);
    // The sub trigger gave the highlight up, as any item does.
    expect(menu.highlighted()).toEqual([]);
  });

  it("keeps the delay from restarting while the pointer moves on the sub trigger", () => {
    const menu = mount();
    openWithPointer(menu);
    const trigger = menu.item("more:sub-trigger");
    hover(trigger);
    vi.advanceTimersByTime(60);
    pointer("pointermove", trigger, { x: 2 });
    vi.advanceTimersByTime(40);
    expect(menu.sub("more").isOpen()).toBe(true);
  });

  it("does not open for a touch move", () => {
    const menu = mount();
    openWithPointer(menu);
    pointer("pointermove", menu.item("more:sub-trigger"), { pointerType: "touch" });
    vi.advanceTimersByTime(500);
    expect(menu.sub("more").isOpen()).toBe(false);
  });

  it("opens on click, at once, and keeps focus on the sub trigger", () => {
    const menu = mount();
    openWithPointer(menu);
    menu.item("more:sub-trigger").click();
    expect(menu.sub("more").isOpen()).toBe(true);
    expect(menu.isOpen()).toBe(true);
    menu.item("more:sub-trigger").click();
    expect(menu.sub("more").isOpen()).toBe(true);
  });

  it.each(dropdownMenuSpec.keyboard.filter((binding) => binding.slot === "sub-trigger"))(
    "$key on the sub trigger when $when: $then",
    (binding) => {
      const rtl = binding.code === "ArrowLeft";
      const menu = mount({ props: rtl ? { dir: "rtl" } : {} });
      openWithKey(menu);
      menu.item("more:sub-trigger").focus();
      const event = pressKey(binding.code === "Space" ? " " : binding.code);
      expect(event.defaultPrevented).toBe(true);
      expect(menu.sub("more").isOpen()).toBe(true);
      expect(active()).toBe(menu.item("save-as"));
      expect(menu.highlighted()).toContain("save-as");
    },
  );

  it("opens with the arrow that points to the inline end only", () => {
    const ltr = mount();
    openWithKey(ltr);
    ltr.item("more:sub-trigger").focus();
    pressKey("ArrowLeft");
    expect(ltr.sub("more").isOpen()).toBe(false);
    ltr.destroy();

    const rtl = mount({ props: { dir: "rtl" } });
    openWithKey(rtl);
    rtl.item("more:sub-trigger").focus();
    pressKey("ArrowRight");
    expect(rtl.sub("more").isOpen()).toBe(false);
  });

  it("ignores the opening keys while a modifier is held", () => {
    const menu = mount();
    openWithKey(menu);
    menu.item("more:sub-trigger").focus();
    pressKey("ArrowRight", { shiftKey: true });
    pressKey("Enter", { ctrlKey: true });
    expect(menu.sub("more").isOpen()).toBe(false);
  });

  it("moves focus into an open submenu on ArrowRight", () => {
    const menu = mount();
    openSubmenuWithPointer(menu);
    expect(active()).toBe(menu.item("more:sub-trigger"));
    pressKey("ArrowRight");
    expect(active()).toBe(menu.item("save-as"));
  });

  it("does not open with Space while a typeahead search is in progress", () => {
    const menu = mount();
    openWithKey(menu);
    pressKey("m");
    expect(active()).toBe(menu.item("more:sub-trigger"));
    const space = pressKey(" ");
    expect(space.defaultPrevented).toBe(true);
    // Space extended the query "m " and nothing matches it, so nothing moved or opened.
    expect(menu.sub("more").isOpen()).toBe(false);
    expect(menu.isOpen()).toBe(true);
  });

  it("does not open a disabled sub trigger", () => {
    const nodes = createMenuNodes().map((node) =>
      node.type === "sub" ? { ...node, disabled: true } : node,
    );
    const menu = mount({ nodes });
    openWithPointer(menu);
    const trigger = menu.item("more:sub-trigger");
    expect(trigger.getAttribute("aria-disabled")).toBe("true");
    expect(trigger.hasAttribute("data-disabled")).toBe(true);
    hover(trigger);
    vi.advanceTimersByTime(500);
    trigger.click();
    expect(menu.sub("more").isOpen()).toBe(false);
    expect(menu.highlighted()).toEqual([]);
    // The keys skip it.
    menu.item("email").focus();
    pressKey("ArrowDown");
    expect(active()).toBe(menu.item("delete"));
  });

  it("keeps the sub trigger highlighted and expanded while the submenu is open", () => {
    const menu = mount();
    openSubmenuWithKey(menu);
    const trigger = menu.item("more:sub-trigger");
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(trigger.getAttribute("data-state")).toBe("open");
    expect(trigger.getAttribute("aria-controls")).toBe("more:sub-content");
    expect(trigger.hasAttribute("data-highlighted")).toBe(true);
    expect(menu.highlighted()).toEqual(["more:sub-trigger", "save-as"]);
  });

  it("labels the submenu by its sub trigger", () => {
    const menu = mount();
    openSubmenuWithKey(menu);
    expect(menu.sub("more").content()?.getAttribute("aria-labelledby")).toBe("more:sub-trigger");
    expect(menu.sub("more").content()?.getAttribute("role")).toBe("menu");
  });
});

describe("submenu: closing", () => {
  it.each(dropdownMenuSpec.keyboard.filter((binding) => binding.slot === "sub-content"))(
    "$key on the sub content when $when: $then",
    (binding) => {
      const rtl = binding.code === "ArrowRight";
      const menu = mount({ props: rtl ? { dir: "rtl" } : {} });
      openWithKey(menu);
      menu.item("more:sub-trigger").focus();
      pressKey(rtl ? "ArrowLeft" : "ArrowRight");
      expect(menu.sub("more").isOpen()).toBe(true);
      const event = pressKey(binding.code);
      expect(event.defaultPrevented).toBe(true);
      if (binding.code === "Escape") {
        expect(event.defaultPrevented).toBe(true);
      }
      expect(menu.sub("more").isOpen()).toBe(false);
      expect(menu.isOpen()).toBe(true);
      expect(active()).toBe(menu.item("more:sub-trigger"));
      expect(menu.highlighted()).toEqual(["more:sub-trigger"]);
    },
  );

  it("does not close the submenu with the arrow that points to its parent's opposite side", () => {
    const menu = mount();
    openSubmenuWithKey(menu);
    pressKey("ArrowRight");
    expect(menu.sub("more").isOpen()).toBe(true);
  });

  it("closes only the innermost menu on Escape, and the menu on the next one", () => {
    const menu = mount();
    openSubmenuWithKey(menu);
    pressKey("Escape");
    expect(menu.sub("more").isOpen()).toBe(false);
    expect(menu.isOpen()).toBe(true);
    expect(active()).toBe(menu.item("more:sub-trigger"));
    pressKey("Escape");
    expect(menu.isOpen()).toBe(false);
    expect(active()).toBe(menu.trigger);
  });

  it("closes the submenu first on Escape while focus is still on the sub trigger", () => {
    const menu = mount();
    openSubmenuWithPointer(menu);
    pressKey("Escape");
    expect(menu.sub("more").isOpen()).toBe(false);
    expect(menu.isOpen()).toBe(true);
    expect(active()).toBe(menu.item("more:sub-trigger"));
  });

  it("closes every level on Tab in the submenu and returns focus to the trigger", () => {
    const menu = mount();
    openSubmenuWithKey(menu);
    const event = pressKey("Tab");
    expect(event.defaultPrevented).toBe(true);
    expect(menu.sub("more").isOpen()).toBe(false);
    expect(menu.isOpen()).toBe(false);
    expect(active()).toBe(menu.trigger);
  });

  it("closes every level when an item of the submenu is activated, the submenu first", () => {
    const order: string[] = [];
    const nodes = createMenuNodes().map((node) =>
      node.type === "sub"
        ? { ...node, props: { onOpenChange: (open: boolean) => order.push(`sub:${open}`) } }
        : node,
    );
    const menu = mount({
      nodes,
      props: { onOpenChange: (open: boolean) => order.push(`menu:${open}`) },
    });
    openSubmenuWithKey(menu);
    order.length = 0;
    pressKey("Enter");
    expect(order).toEqual(["sub:false", "menu:false"]);
    expect(menu.isOpen()).toBe(false);
    expect(menu.sub("more").isOpen()).toBe(false);
    expect(active()).toBe(menu.trigger);
  });

  it("closes every level on a click of a submenu item", () => {
    const menu = mount();
    openSubmenuWithPointer(menu);
    menu.item("print").click();
    expect(menu.isOpen()).toBe(false);
    expect(menu.sub("more").isOpen()).toBe(false);
  });

  it("keeps both levels open for a submenu item with closeOnSelect false", () => {
    const nodes = createMenuNodes().map((node) =>
      node.type === "sub"
        ? {
            ...node,
            items: [{ type: "item", id: "stay", label: "Stay", closeOnSelect: false } as MenuNode],
          }
        : node,
    );
    const menu = mount({ nodes });
    openSubmenuWithPointer(menu);
    menu.item("stay").click();
    expect(menu.isOpen()).toBe(true);
    expect(menu.sub("more").isOpen()).toBe(true);
  });

  it("does not activate a disabled item of the submenu", () => {
    const menu = mount();
    openSubmenuWithPointer(menu);
    menu.item("export").click();
    expect(menu.sub("more").isOpen()).toBe(true);
    expect(menu.isOpen()).toBe(true);
  });

  it("closes the open submenu when the menu closes", () => {
    const onOpenChange = vi.fn();
    const nodes = createMenuNodes().map((node) =>
      node.type === "sub" ? { ...node, props: { onOpenChange } } : node,
    );
    const menu = mount({ nodes });
    openSubmenuWithPointer(menu);
    onOpenChange.mockClear();
    menu.api().setOpen(false);
    expect(menu.sub("more").isOpen()).toBe(false);
    expect(onOpenChange).toHaveBeenCalledWith(false);
    // Opened again, the menu starts without the submenu.
    openWithPointer(menu);
    expect(menu.sub("more").isOpen()).toBe(false);
    expect(menu.sub("more").content()).toBeNull();
  });

  it("closes the submenu with a menu that a controlled parent closes", () => {
    const menu = mount({ props: { open: true } });
    menu.item("more:sub-trigger").click();
    expect(menu.sub("more").isOpen()).toBe(true);
    menu.service.setProps({ ...menu.service.getSnapshot().props, open: false });
    menu.service.flush();
    menu.service.send({ type: "CLOSE" });
    menu.sync();
    expect(menu.sub("more").isOpen()).toBe(false);
  });

  it("closes both levels on a press outside everything", () => {
    const outside = document.createElement("div");
    document.body.append(outside);
    const menu = mount({ props: { modal: false } });
    openSubmenuWithKey(menu);
    pointer("pointerdown", outside);
    expect(menu.sub("more").isOpen()).toBe(false);
    expect(menu.isOpen()).toBe(false);
  });

  it("closes neither level on a press inside the submenu", () => {
    const menu = mount();
    openSubmenuWithKey(menu);
    pointer("pointerdown", menu.item("print"));
    pointer("pointerdown", menu.sub("more").content() as HTMLElement);
    expect(menu.sub("more").isOpen()).toBe(true);
    expect(menu.isOpen()).toBe(true);
  });

  it("closes only the submenu on a press on the menu around it", () => {
    const menu = mount();
    openSubmenuWithKey(menu);
    pointer("pointerdown", menu.item("paste"));
    expect(menu.sub("more").isOpen()).toBe(false);
    expect(menu.isOpen()).toBe(true);
  });

  it("closes neither level on a press on the sub trigger", () => {
    const menu = mount();
    openSubmenuWithPointer(menu);
    pointer("pointerdown", menu.item("more:sub-trigger"));
    expect(menu.sub("more").isOpen()).toBe(true);
    expect(menu.isOpen()).toBe(true);
  });

  it("keeps the focus move into the submenu from closing the menu around it", () => {
    const menu = mount({ props: { modal: false } });
    openSubmenuWithKey(menu);
    expect(menu.isOpen()).toBe(true);
    menu.item("print").focus();
    expect(menu.isOpen()).toBe(true);
    expect(menu.sub("more").isOpen()).toBe(true);
  });

  it("closes the submenu when the highlight moves to another item of the menu", () => {
    const menu = mount();
    openSubmenuWithPointer(menu);
    pressKey("ArrowDown");
    expect(active()).toBe(menu.item("delete"));
    expect(menu.sub("more").isOpen()).toBe(false);
    expect(menu.isOpen()).toBe(true);
  });

  it("closes the submenu when the pointer highlights another item of the menu", () => {
    const menu = mount();
    openSubmenuWithPointer(menu);
    hover(menu.item("paste"), { x: 5, y: 5 });
    expect(menu.sub("more").isOpen()).toBe(false);
    expect(menu.highlighted()).toEqual(["paste"]);
  });
});

describe("submenu: one at a time", () => {
  const nodes = (): MenuNode[] => [
    { type: "item", id: "copy", label: "Copy" },
    { type: "sub", id: "first", label: "First", items: [{ type: "item", id: "a", label: "A" }] },
    { type: "sub", id: "second", label: "Second", items: [{ type: "item", id: "b", label: "B" }] },
  ];

  it("closes the open submenu when another one opens by the keyboard", () => {
    const menu = mount({ nodes: nodes() });
    openWithKey(menu);
    menu.item("first:sub-trigger").focus();
    pressKey("ArrowRight");
    expect(menu.sub("first").isOpen()).toBe(true);
    pressKey("ArrowLeft");
    menu.item("second:sub-trigger").focus();
    pressKey("ArrowRight");
    expect(menu.sub("second").isOpen()).toBe(true);
    expect(menu.sub("first").isOpen()).toBe(false);
  });

  it("closes the open submenu when the pointer moves to another sub trigger", () => {
    const menu = mount({ nodes: nodes() });
    openWithPointer(menu);
    hover(menu.item("first:sub-trigger"));
    vi.advanceTimersByTime(100);
    expect(menu.sub("first").isOpen()).toBe(true);
    hover(menu.item("second:sub-trigger"), { x: 400, y: 400 });
    expect(menu.sub("first").isOpen()).toBe(false);
    vi.advanceTimersByTime(100);
    expect(menu.sub("second").isOpen()).toBe(true);
  });

  it("closes the open submenu when another one is opened programmatically", () => {
    const menu = mount({ nodes: nodes() });
    openWithPointer(menu);
    menu.sub("first").api().setOpen(true);
    expect(menu.sub("first").isOpen()).toBe(true);
    menu.sub("second").api().setOpen(true);
    expect(menu.sub("second").isOpen()).toBe(true);
    expect(menu.sub("first").isOpen()).toBe(false);
  });
});

describe("submenu: the pointer on its way", () => {
  /** The pointer leaves the sub trigger on its inline-end edge, level with the submenu. */
  const leaveTowardSubmenu = (menu: DropdownMenuHarness, x = 240, y = 310) =>
    pointer("pointerleave", menu.item("more:sub-trigger"), { x, y });

  it("keeps the submenu open and the sub trigger highlighted while the pointer crosses other items toward it", () => {
    const menu = mount();
    openSubmenuWithPointer(menu);
    leaveTowardSubmenu(menu);
    // Inside the safe area between the exit point and the submenu.
    pointer("pointermove", menu.item("paste"), { x: 250, y: 320 });
    pointer("pointermove", menu.item("delete"), { x: 258, y: 330 });
    expect(menu.sub("more").isOpen()).toBe(true);
    expect(menu.highlighted()).toEqual(["more:sub-trigger"]);
    expect(active()).toBe(menu.item("more:sub-trigger"));
  });

  it("highlights the item it reaches after leaving the safe area and closes the submenu", () => {
    const menu = mount();
    openSubmenuWithPointer(menu);
    leaveTowardSubmenu(menu);
    pointer("pointermove", menu.item("paste"), { x: 250, y: 320 });
    pointer("pointermove", menu.item("paste"), { x: 180, y: 200 });
    expect(menu.sub("more").isOpen()).toBe(false);
    expect(menu.highlighted()).toEqual(["paste"]);
  });

  it("ends the grace when the pointer reaches the submenu", () => {
    const menu = mount();
    openSubmenuWithPointer(menu);
    leaveTowardSubmenu(menu);
    pointer("pointermove", menu.sub("more").content() as HTMLElement, { x: 270, y: 320 });
    // The submenu is reached: an item of the menu around it highlights normally again, and the
    // submenu closes with it.
    pointer("pointermove", menu.item("paste"), { x: 250, y: 320 });
    expect(menu.highlighted()).toEqual(["paste"]);
    expect(menu.sub("more").isOpen()).toBe(false);
  });

  it("highlights the items of the submenu the pointer reaches", () => {
    const menu = mount();
    openSubmenuWithPointer(menu);
    leaveTowardSubmenu(menu);
    hover(menu.item("save-as"), { x: 270, y: 320 });
    expect(active()).toBe(menu.item("save-as"));
    expect(menu.sub("more").isOpen()).toBe(true);
    expect(menu.highlighted()).toEqual(["more:sub-trigger", "save-as"]);
  });

  it("ends the grace when the pointer returns to the sub trigger", () => {
    const menu = mount();
    openSubmenuWithPointer(menu);
    leaveTowardSubmenu(menu);
    pointer("pointermove", menu.item("more:sub-trigger"), { x: 230, y: 312 });
    pointer("pointermove", menu.item("paste"), { x: 250, y: 320 });
    expect(menu.highlighted()).toEqual(["paste"]);
    expect(menu.sub("more").isOpen()).toBe(false);
  });

  it("does not hold a pointer that was never on its way to a submenu", () => {
    const menu = mount();
    openWithPointer(menu);
    hover(menu.item("paste"), { x: 250, y: 320 });
    expect(menu.highlighted()).toEqual(["paste"]);
  });

  it("gives the highlight of a sub trigger that did not open back to the content", () => {
    const menu = mount();
    openWithPointer(menu);
    hover(menu.item("more:sub-trigger"));
    leaveTowardSubmenu(menu);
    expect(menu.highlighted()).toEqual([]);
    expect(active()).toBe(menu.content());
  });

  it("mirrors the submenu to the left in right-to-left", () => {
    const menu = mount({
      props: { dir: "rtl" },
      subContentBox: { x: 20, y: 300, width: 140, height: 100 },
    });
    openWithPointer(menu);
    menu.item("more:sub-trigger").getBoundingClientRect = () =>
      rect({ x: 400, y: 300, width: 160, height: 28 });
    hover(menu.item("more:sub-trigger"), { x: 410, y: 310 });
    vi.advanceTimersByTime(100);
    expect(menu.sub("more").api().side).toBe("left");
    pointer("pointerleave", menu.item("more:sub-trigger"), { x: 400, y: 310 });
    // The safe area lies between the exit point and the right edge of the submenu's box.
    pointer("pointermove", menu.item("paste"), { x: 300, y: 330 });
    expect(menu.highlighted()).toEqual(["more:sub-trigger"]);
    pointer("pointermove", menu.item("paste"), { x: 400, y: 100 });
    expect(menu.highlighted()).toEqual(["paste"]);
  });
});

describe("submenu: its own items", () => {
  it("moves the highlight inside the submenu and stops at its ends", () => {
    const menu = mount();
    openSubmenuWithKey(menu);
    expect(active()).toBe(menu.item("save-as"));
    pressKey("ArrowDown");
    // "Export" is disabled.
    expect(active()).toBe(menu.item("print"));
    pressKey("ArrowDown");
    expect(active()).toBe(menu.item("print"));
    pressKey("Home");
    expect(active()).toBe(menu.item("save-as"));
    pressKey("End");
    expect(active()).toBe(menu.item("print"));
    expect(menu.sub("more").isOpen()).toBe(true);
  });

  it("loops inside the submenu with the loopFocus of the submenu, not the menu's", () => {
    const loopingMenu = mount({ props: { loopFocus: true } });
    openSubmenuWithKey(loopingMenu);
    pressKey("ArrowUp");
    expect(active()).toBe(loopingMenu.item("save-as"));
    loopingMenu.destroy();

    const nodes = createMenuNodes().map((node) =>
      node.type === "sub" ? { ...node, props: { loopFocus: true } } : node,
    );
    const menu = mount({ nodes });
    openSubmenuWithKey(menu);
    pressKey("ArrowUp");
    expect(active()).toBe(menu.item("print"));
  });

  it("searches only the items of the menu that has focus", () => {
    const menu = mount();
    openSubmenuWithKey(menu);
    pressKey("p");
    expect(active()).toBe(menu.item("print"));
    // "Paste" belongs to the menu around the submenu.
    expect(menu.sub("more").isOpen()).toBe(true);
    vi.advanceTimersByTime(500);
    pressKey("d");
    expect(active()).toBe(menu.item("print"));
  });

  it("finds a sub trigger by its text in the menu around it", () => {
    const menu = mount();
    openWithKey(menu);
    pressKey("m");
    expect(active()).toBe(menu.item("more:sub-trigger"));
  });

  it("matches the textValue of a sub trigger", () => {
    const nodes: MenuNode[] = [
      { type: "item", id: "copy", label: "Copy" },
      { type: "sub", id: "more", label: "More", items: [{ type: "item", id: "a", label: "A" }] },
    ];
    const menu = mount({ nodes });
    const trigger = () => menu.sub("more").api().getSubTriggerProps({ textValue: "Zebra" });
    openWithKey(menu);
    trigger();
    pressKey("z");
    expect(active()).toBe(menu.item("more:sub-trigger"));
  });

  it("ignores a key that bubbles from the submenu through the content of the menu around it", () => {
    const menu = mount();
    openSubmenuWithKey(menu);
    const content = menu.content() as HTMLElement;
    const handler = menu.api().getContentProps().onKeyDown as (event: unknown) => void;
    const tab = new KeyboardEvent("keydown", { key: "Tab", cancelable: true });
    // What React does with a portal: the parent content's handler sees the event of its child.
    handler({
      key: "Tab",
      target: menu.item("print"),
      currentTarget: content,
      preventDefault: () => tab.preventDefault(),
    });
    expect(tab.defaultPrevented).toBe(false);
    expect(menu.isOpen()).toBe(true);
    expect(menu.sub("more").isOpen()).toBe(true);
  });

  it("leaves the items of a submenu rendered inside the menu out of the menu's items", () => {
    const menu = mount({ portalSubmenus: false });
    openSubmenuWithKey(menu);
    pressKey("Escape");
    expect(menu.sub("more").isOpen()).toBe(false);
    menu.item("delete").focus();
    pressKey("ArrowUp");
    expect(active()).toBe(menu.item("more:sub-trigger"));
    // Open again: the keys of the submenu move inside it, never into the menu around it.
    pressKey("ArrowRight");
    pressKey("End");
    expect(active()).toBe(menu.item("print"));
    pressKey("ArrowDown");
    expect(active()).toBe(menu.item("print"));
  });

  it("scopes the typeahead of a menu to its own items when the submenu is nested in the DOM", () => {
    const menu = mount({ portalSubmenus: false });
    openSubmenuWithKey(menu);
    pressKey("Escape");
    menu.item("copy").focus();
    vi.advanceTimersByTime(500);
    pressKey("s");
    // "Save as" is in the submenu; in this menu "s" matches "Show hidden".
    expect(active()).toBe(menu.item("hidden"));
  });
});

describe("submenu: placement", () => {
  it("places the submenu on the inline-end side of its sub trigger, aligned to its start", () => {
    const menu = mount();
    openWithPointer(menu);
    const trigger = menu.item("more:sub-trigger");
    trigger.getBoundingClientRect = () => rect({ x: 100, y: 300, width: 160, height: 28 });
    menu.item("more:sub-trigger").click();
    const { position } = menu.sub("more").service.getSnapshot().context;
    expect(position).toMatchObject({ side: "right", align: "start", x: 260, y: 300 });
    expect(menu.sub("more").positioner()?.getAttribute("data-side")).toBe("right");
    expect(menu.sub("more").content()?.getAttribute("data-align")).toBe("start");
  });

  it("flips to the other side when there is no room", () => {
    const menu = mount();
    openWithPointer(menu);
    menu.item("more:sub-trigger").getBoundingClientRect = () =>
      rect({ x: 800, y: 300, width: 160, height: 28 });
    menu.item("more:sub-trigger").click();
    expect(menu.sub("more").service.getSnapshot().context.position).toMatchObject({
      side: "left",
      x: 660,
    });
  });

  it("opens on the left in right-to-left and flips to the right when there is no room", () => {
    const menu = mount({ props: { dir: "rtl" } });
    openWithPointer(menu);
    menu.item("more:sub-trigger").getBoundingClientRect = () =>
      rect({ x: 20, y: 300, width: 160, height: 28 });
    menu.item("more:sub-trigger").click();
    expect(menu.sub("more").service.getSnapshot().context.position).toMatchObject({
      side: "right",
      x: 180,
    });
  });

  it("applies the sideOffset and alignOffset of the submenu", () => {
    const nodes = createMenuNodes().map((node) =>
      node.type === "sub" ? { ...node, props: { sideOffset: 6, alignOffset: 4 } } : node,
    );
    const menu = mount({ nodes });
    openWithPointer(menu);
    menu.item("more:sub-trigger").getBoundingClientRect = () =>
      rect({ x: 100, y: 300, width: 160, height: 28 });
    menu.item("more:sub-trigger").click();
    expect(menu.sub("more").service.getSnapshot().context.position).toMatchObject({
      x: 266,
      y: 304,
    });
  });
});
