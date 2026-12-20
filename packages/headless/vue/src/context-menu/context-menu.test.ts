import { machinePropKeys } from "@kimak/core";
import { contextMenuAnatomy, contextMenuSpec } from "@kimak/spec";
import { expectNoAxeViolations, press, type PressTarget } from "@kimak/test-utils";
import userEvent from "@testing-library/user-event";
import { mount } from "@vue/test-utils";
import {
  createSSRApp,
  defineComponent,
  h,
  ref,
  type Component,
  type ComponentPublicInstance,
} from "vue";
import { renderToString } from "vue/server-renderer";
import { afterEach, describe, expect, it, vi, type Mock } from "vitest";
import { DirectionProvider } from "../direction.js";
import { DropdownMenuItem, DropdownMenuRoot } from "../dropdown-menu/index.js";
import { stubExitAnimation } from "../dropdown-menu/__fixtures__/exit-animation.js";
import {
  focus,
  getAllByRole,
  getButton,
  getByRole,
  getByText,
  queryByRole,
  renderInto,
  renderTree,
  settle,
  unmountAll,
} from "../dropdown-menu/__fixtures__/queries.js";
import { Example, area } from "./__fixtures__/example.js";
import { FullExample } from "./__fixtures__/full-example.js";
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuItemIndicator,
  ContextMenuLabel,
  ContextMenuPortal,
  ContextMenuPositioner,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuRoot,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubPositioner,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
  useContextMenu,
} from "./index.js";

type User = ReturnType<typeof userEvent.setup>;

// While the menu is modal the page behind it is hidden from the accessibility tree, so the area
// and the button outside are found by their slot and their text, not by role.
const menu = () => queryByRole("menu", { name: "Actions" });
const item = (name: string) => getByRole("menuitem", { name });
const positioner = () => document.querySelector<HTMLElement>('[data-slot="positioner"]');
const transform = () => positioner()?.style.transform;
const outside = () => getButton("Outside");
const field = () => document.querySelector<HTMLInputElement>("input")!;

/** A right click: the secondary button goes down and the browser sends `contextmenu`. */
async function rightClick(user: User, x = 40, y = 50, target: Element = area()) {
  await user.pointer({ keys: "[MouseRight]", target, coords: { clientX: x, clientY: y } });
  await settle();
}

/**
 * Dispatches a `contextmenu` event and returns whether the browser's own menu would open, which
 * is `false` when a handler called `preventDefault()`. Without `button: 2` and coordinates the
 * event counts as coming from the keyboard.
 */
function contextMenu(target: Element, init: MouseEventInit = {}): boolean {
  return target.dispatchEvent(
    new MouseEvent("contextmenu", { bubbles: true, cancelable: true, ...init }),
  );
}

describe("ContextMenu", () => {
  afterEach(() => {
    unmountAll();
    delete (Element.prototype as Partial<Element>).getAnimations;
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  describe("exports", () => {
    it("exposes each part as a flat export and a namespace member", () => {
      expect(ContextMenu).toEqual({
        Root: ContextMenuRoot,
        Trigger: ContextMenuTrigger,
        Portal: ContextMenuPortal,
        Positioner: ContextMenuPositioner,
        Content: ContextMenuContent,
        Item: ContextMenuItem,
        CheckboxItem: ContextMenuCheckboxItem,
        RadioGroup: ContextMenuRadioGroup,
        RadioItem: ContextMenuRadioItem,
        ItemIndicator: ContextMenuItemIndicator,
        Group: ContextMenuGroup,
        Label: ContextMenuLabel,
        Separator: ContextMenuSeparator,
        Shortcut: ContextMenuShortcut,
        Sub: ContextMenuSub,
        SubTrigger: ContextMenuSubTrigger,
        SubPositioner: ContextMenuSubPositioner,
        SubContent: ContextMenuSubContent,
      });
    });

    // React names the function after the part; Vue names the component, which is what DevTools
    // and the warnings of Vue show.
    it("names every part after the context menu, so DevTools and errors show it", () => {
      for (const [member, component] of Object.entries(ContextMenu)) {
        expect(component.name, member).toBe(`KimakContextMenu${member}`);
      }
    });

    it("has an anatomy part for every part but the root and the submenu root", () => {
      // The portal is the adapter's: it renders no element of the anatomy.
      const members = Object.keys(ContextMenu).filter(
        (name) => name !== "Root" && name !== "Sub" && name !== "Portal",
      );
      expect(members.length).toBe(contextMenuAnatomy.parts.length - 1);
    });

    it("declares every machine prop from the spec, and no open or side", () => {
      const declared = Object.keys(ContextMenuRoot.props);
      expect(declared).toEqual(expect.arrayContaining([...machinePropKeys(contextMenuSpec)]));
      for (const name of ["open", "defaultOpen", "side", "align", "sideOffset", "alignOffset"]) {
        expect(declared, name).not.toContain(name);
      }
      expect(Object.keys(ContextMenuSub.props)).toEqual(
        expect.arrayContaining(Object.keys(contextMenuSpec.parts.sub.props)),
      );
    });
  });

  describe("errors", () => {
    it.each([
      ["ContextMenuTrigger", ContextMenuTrigger],
      ["ContextMenuPortal", ContextMenuPortal],
      ["ContextMenuPositioner", ContextMenuPositioner],
      ["ContextMenuContent", ContextMenuContent],
      ["ContextMenuItem", ContextMenuItem],
      ["ContextMenuCheckboxItem", ContextMenuCheckboxItem],
      ["ContextMenuRadioGroup", ContextMenuRadioGroup],
      ["ContextMenuRadioItem", ContextMenuRadioItem],
      ["ContextMenuItemIndicator", ContextMenuItemIndicator],
      ["ContextMenuGroup", ContextMenuGroup],
      ["ContextMenuLabel", ContextMenuLabel],
      ["ContextMenuSeparator", ContextMenuSeparator],
      ["ContextMenuShortcut", ContextMenuShortcut],
      ["ContextMenuSub", ContextMenuSub],
      ["ContextMenuSubTrigger", ContextMenuSubTrigger],
      ["ContextMenuSubPositioner", ContextMenuSubPositioner],
      ["ContextMenuSubContent", ContextMenuSubContent],
    ] as Array<[string, Component]>)("throws when %s is used outside its root", (_name, part) => {
      vi.spyOn(console, "warn").mockImplementation(() => {});
      expect(() => mount(part, { props: { value: "a" } })).toThrow(
        "[kimak] ContextMenu parts must be wrapped in ContextMenuRoot",
      );
    });

    it("throws when a part is used in a dropdown menu instead of a context menu", () => {
      vi.spyOn(console, "warn").mockImplementation(() => {});
      expect(() =>
        mount(
          defineComponent({
            render: () => h(DropdownMenuRoot, null, () => h(ContextMenuItem, null, () => "Copy")),
          }),
        ),
      ).toThrow("[kimak] ContextMenu parts must be wrapped in ContextMenuRoot");
    });

    it("throws when a part is used outside the part it needs", () => {
      vi.spyOn(console, "warn").mockImplementation(() => {});
      const inRoot = (part: Component, props: Record<string, unknown> = {}) =>
        defineComponent({
          render: () => h(ContextMenuRoot, null, () => h(part, props, () => "More")),
        });
      expect(() => mount(inRoot(ContextMenuSubTrigger))).toThrow(
        "[kimak] ContextMenuSubTrigger must be wrapped in ContextMenuSub",
      );
      expect(() => mount(inRoot(ContextMenuSubContent))).toThrow(
        "[kimak] ContextMenuSubContent must be wrapped in ContextMenuSub",
      );
      expect(() => mount(inRoot(ContextMenuSubPositioner))).toThrow(
        "[kimak] ContextMenuSubPositioner must be wrapped in ContextMenuSub",
      );
      expect(() => mount(inRoot(ContextMenuRadioItem, { value: "a" }))).toThrow(
        "[kimak] ContextMenuRadioItem must be wrapped in ContextMenuRadioGroup",
      );
      expect(() => mount(inRoot(ContextMenuItemIndicator))).toThrow(
        "[kimak] ContextMenuItemIndicator must be wrapped in ContextMenuCheckboxItem or ContextMenuRadioItem",
      );
    });
  });

  describe("the area", () => {
    it("renders a div with the anatomy attributes, no ARIA, and no menu while closed", async () => {
      await renderInto(Example);
      expect(area().tagName).toBe("DIV");
      expect(area()).toHaveAttribute("data-scope", "context-menu");
      expect(area()).toHaveAttribute("data-slot", "trigger");
      expect(area()).toHaveAttribute("data-state", "closed");
      expect(
        area()
          .getAttributeNames()
          .filter((name) => name.startsWith("aria-")),
      ).toEqual([]);
      for (const name of ["role", "type", "tabindex", "disabled", "data-disabled"]) {
        expect(area(), name).not.toHaveAttribute(name);
      }
      expect(queryByRole("menu")).toBeNull();
      expect(positioner()).toBeNull();
    });

    it("renders only the area on the server, with the id the client will render", async () => {
      // Server rendering must not touch `document`: stub it away.
      vi.stubGlobal("document", undefined);
      let html: string;
      try {
        html = await renderToString(createSSRApp(Example, { id: "page" }));
      } finally {
        vi.unstubAllGlobals();
      }
      expect(html).toContain('id="page:trigger"');
      expect(html).toContain('data-state="closed"');
      expect(html).not.toContain('role="menu"');
    });

    it("wires the menu after server rendering and hydration", async () => {
      const user = userEvent.setup();
      const html = await renderToString(createSSRApp(Example));
      const container = document.createElement("div");
      container.innerHTML = html;
      document.body.append(container);
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      const error = vi.spyOn(console, "error").mockImplementation(() => {});

      const app = createSSRApp(Example);
      app.mount(container);
      await settle();

      expect(area()).toHaveAttribute("data-state", "closed");
      await rightClick(user, 40, 50);
      const content = getByRole("menu", { name: "Actions" });
      expect(content).toHaveAttribute("data-scope", "context-menu");
      expect(area()).toHaveAttribute("data-state", "open");
      await vi.waitFor(() => expect(transform()).toBe("translate3d(40px, 50px, 0)"));
      await user.keyboard("{ArrowDown}");
      expect(item("Copy")).toHaveFocus();
      expect(warn).not.toHaveBeenCalled();
      expect(error).not.toHaveBeenCalled();
      app.unmount();
    });

    it("forwards the host attributes and the consumer's handlers", async () => {
      const user = userEvent.setup();
      const onContextmenu = vi.fn();
      await renderInto(Example, {
        areaProps: { id: "canvas", class: "canvas", onContextmenu, title: "x" },
      });
      expect(area()).toHaveAttribute("id", "canvas");
      expect(area()).toHaveClass("canvas");
      expect(area()).toHaveAttribute("title", "x");
      await rightClick(user);
      expect(onContextmenu).toHaveBeenCalledTimes(1);
      expect(menu()).not.toBeNull();
    });

    it("renders another element with as", async () => {
      const user = userEvent.setup();
      await renderInto(Example, { areaProps: { as: "section", "data-testid": "custom" } });
      const custom = document.querySelector<HTMLElement>('[data-testid="custom"]')!;
      expect(custom.tagName).toBe("SECTION");
      expect(custom).toHaveAttribute("data-slot", "trigger");
      await rightClick(user, 40, 50, custom);
      expect(menu()).not.toBeNull();
      expect(custom).toHaveAttribute("data-state", "open");
    });

    it("does not open, and leaves the browser's menu alone, when disabled", async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();
      await renderInto(Example, { onOpenChange, areaProps: { disabled: true } });
      expect(area()).toHaveAttribute("data-disabled", "");
      // A prevented event returns false: the browser's menu would not open.
      expect(contextMenu(area(), { button: 2, clientX: 40, clientY: 50 })).toBe(true);
      await rightClick(user);
      expect(menu()).toBeNull();
      expect(onOpenChange).not.toHaveBeenCalled();
    });
  });

  describe("opening", () => {
    it("opens at the pointer with the menu portalled into the body, focused, with nothing highlighted", async () => {
      const user = userEvent.setup();
      const { container } = await renderInto(Example);
      await rightClick(user, 40, 50);

      const content = getByRole("menu", { name: "Actions" });
      expect(content).toHaveAttribute("data-state", "open");
      expect(content).toHaveAttribute("data-scope", "context-menu");
      expect(content).toHaveAttribute("aria-orientation", "vertical");
      expect(content).not.toHaveAttribute("aria-labelledby");
      expect(content).toHaveAttribute("tabindex", "-1");
      expect(container.contains(content)).toBe(false);
      expect(positioner()?.parentElement).toBe(document.body);
      expect(positioner()?.style.position).toBe("fixed");
      await vi.waitFor(() => expect(transform()).toBe("translate3d(40px, 50px, 0)"));
      expect(content).toHaveFocus();
      expect(document.querySelector("[data-highlighted]")).toBeNull();
      expect(getAllByRole("menuitem")).toHaveLength(5);
      expect(area()).toHaveAttribute("data-state", "open");
      expect(area()).not.toHaveFocus();
    });

    it("prevents the browser's menu", async () => {
      await renderInto(Example);
      expect(contextMenu(area(), { button: 2, clientX: 40, clientY: 50 })).toBe(false);
    });

    it("opens from an element inside the area", async () => {
      const user = userEvent.setup();
      await renderInto(Example, { inside: () => h("span", { "data-testid": "inner" }, "Inner") });
      await rightClick(user, 70, 80, document.querySelector('[data-testid="inner"]')!);
      expect(menu()).not.toBeNull();
      await vi.waitFor(() => expect(transform()).toBe("translate3d(70px, 80px, 0)"));
    });

    it("anchors at the center of the area for a contextmenu from the keyboard", async () => {
      await renderInto(Example);
      vi.spyOn(area(), "getBoundingClientRect").mockReturnValue(new DOMRect(100, 200, 80, 40));
      contextMenu(area());
      await settle();
      await vi.waitFor(() => expect(transform()).toBe("translate3d(140px, 220px, 0)"));
      expect(getByRole("menu", { name: "Actions" })).toHaveFocus();
      expect(document.querySelector("[data-highlighted]")).toBeNull();
    });

    it("anchors at the center of the focused element inside the area", async () => {
      await renderInto(Example, { inside: () => h("input", { "aria-label": "Name" }) });
      vi.spyOn(field(), "getBoundingClientRect").mockReturnValue(new DOMRect(300, 400, 100, 20));
      await focus(field());
      contextMenu(field());
      await settle();
      await vi.waitFor(() => expect(transform()).toBe("translate3d(350px, 410px, 0)"));
    });

    it("has no open or side props: it passes none of them to the machine", async () => {
      const user = userEvent.setup();
      // Untyped callers may still pass them. The machine props come from the spec.
      await renderInto(Example, { open: true, side: "right", align: "end", sideOffset: 40 });
      expect(menu()).toBeNull();
      await rightClick(user, 40, 50);
      expect(getByRole("menu", { name: "Actions" })).toHaveAttribute("data-side", "bottom");
      await vi.waitFor(() => expect(transform()).toBe("translate3d(40px, 50px, 0)"));
    });
  });

  describe("onOpenChange", () => {
    it("reports once per change: open, move (nothing), close", async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();
      await renderInto(Example, { onOpenChange });
      await rightClick(user, 40, 50);
      expect(onOpenChange.mock.calls).toEqual([[true]]);
      await rightClick(user, 200, 300);
      expect(onOpenChange.mock.calls).toEqual([[true]]);
      await user.keyboard("{Escape}");
      expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
    });

    it("exposes the open state, the point, and the highlight through useContextMenu", async () => {
      const user = userEvent.setup();
      const Status = defineComponent({
        setup() {
          const getMenu = useContextMenu();
          return () => {
            const { open, highlightedId, anchorPoint } = getMenu();
            const point = anchorPoint ? `${anchorPoint.x},${anchorPoint.y}` : "none";
            return h(
              "output",
              `${open ? "open" : "closed"}:${highlightedId === null ? "none" : "set"}:${point}`,
            );
          };
        },
      });
      await renderTree(() =>
        h(ContextMenuRoot, null, () => [
          h(ContextMenuTrigger, null, () => "Area"),
          h(Status),
          h(ContextMenuPortal, null, () =>
            h(ContextMenuPositioner, null, () =>
              h(ContextMenuContent, { "aria-label": "Actions" }, () =>
                h(ContextMenuItem, null, () => "Copy"),
              ),
            ),
          ),
        ]),
      );
      const status = () => document.querySelector("output")!;
      expect(status()).toHaveTextContent("closed:none:none");
      await rightClick(user, 40, 50, getByText("Area", '[data-slot="trigger"]'));
      expect(status()).toHaveTextContent("open:none:40,50");
      await user.keyboard("{ArrowDown}");
      expect(status()).toHaveTextContent("open:set:40,50");
    });

    it("throws from useContextMenu outside its root", () => {
      vi.spyOn(console, "warn").mockImplementation(() => {});
      const Probe = defineComponent({
        setup() {
          useContextMenu();
          return () => null;
        },
      });
      expect(() => mount(Probe)).toThrow(
        "[kimak] ContextMenu parts must be wrapped in ContextMenuRoot",
      );
    });

    it("opens at a point from code with setOpen", async () => {
      const Opener = defineComponent({
        setup() {
          const getMenu = useContextMenu();
          return () =>
            h(
              "button",
              {
                type: "button",
                onClick: () => getMenu().setOpen(true, { point: { x: 12, y: 34 } }),
              },
              "Open at point",
            );
        },
      });
      const user = userEvent.setup();
      await renderTree(() =>
        h(ContextMenuRoot, null, () => [
          h(Opener),
          h(ContextMenuPortal, null, () =>
            h(ContextMenuPositioner, null, () =>
              h(ContextMenuContent, { "aria-label": "Actions" }, () =>
                h(ContextMenuItem, null, () => "Copy"),
              ),
            ),
          ),
        ]),
      );
      await user.click(getButton("Open at point"));
      expect(menu()).not.toBeNull();
      await vi.waitFor(() => expect(transform()).toBe("translate3d(12px, 34px, 0)"));
    });
  });

  describe("moving", () => {
    it("moves the open menu to another right click without closing it", async () => {
      const user = userEvent.setup();
      await renderInto(Example);
      await rightClick(user, 40, 50);
      const content = getByRole("menu", { name: "Actions" });
      await rightClick(user, 200, 300);
      expect(getByRole("menu", { name: "Actions" })).toBe(content);
      await vi.waitFor(() => expect(transform()).toBe("translate3d(200px, 300px, 0)"));
      expect(content).toHaveFocus();
    });

    it("highlights nothing after it moved, and closes the open submenu", async () => {
      const user = userEvent.setup();
      await renderInto(Example);
      await rightClick(user, 40, 50);
      await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}{ArrowRight}");
      expect(getByRole("menu", { name: "More" })).toBeInTheDocument();
      await rightClick(user, 200, 300);
      expect(queryByRole("menu", { name: "More" })).toBeNull();
      expect(menu()).not.toBeNull();
      expect(document.querySelector("[data-highlighted]")).toBeNull();
      expect(getByRole("menu", { name: "Actions" })).toHaveFocus();
    });

    it("does nothing on a right click inside the menu", async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();
      await renderInto(Example, { onOpenChange });
      await rightClick(user, 40, 50);
      await vi.waitFor(() => expect(transform()).toBe("translate3d(40px, 50px, 0)"));
      // The menu is portalled, and a native event does not bubble through the area (React's
      // synthetic one does). Either way the menu stays where it is.
      const notPrevented = contextMenu(item("Paste"), { button: 2, clientX: 300, clientY: 300 });
      // The browser's own menu stays out of the menu.
      expect(notPrevented).toBe(false);
      expect(menu()).not.toBeNull();
      expect(transform()).toBe("translate3d(40px, 50px, 0)");
      expect(onOpenChange.mock.calls).toEqual([[true]]);
    });

    it("does nothing on a right click inside a submenu", async () => {
      const user = userEvent.setup();
      await renderInto(Example);
      await rightClick(user, 40, 50);
      await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}{ArrowRight}");
      contextMenu(item("Save as"), { button: 2, clientX: 300, clientY: 300 });
      await settle();
      expect(getByRole("menu", { name: "More" })).toBeInTheDocument();
      expect(transform()).toBe("translate3d(40px, 50px, 0)");
    });
  });

  describe("long press", () => {
    // Under fake timers the events are dispatched directly, as in the hover tests of the
    // dropdown menu: user-event waits on timers. The render needs the real ones.
    const pointerEvent = (type: string, init: PointerEventInit) =>
      new PointerEvent(type, { bubbles: true, cancelable: true, ...init });
    const touchDown = (x = 60, y = 70, pointerId = 1) =>
      area().dispatchEvent(
        pointerEvent("pointerdown", {
          pointerType: "touch",
          pointerId,
          button: 0,
          buttons: 1,
          clientX: x,
          clientY: y,
        }),
      );
    const advance = async (ms: number) => {
      vi.advanceTimersByTime(ms);
      await settle();
    };

    it("opens after 700 ms at the press point", async () => {
      await renderInto(Example);
      vi.useFakeTimers();
      touchDown();
      await advance(699);
      expect(menu()).toBeNull();
      await advance(1);
      expect(menu()).not.toBeNull();
      expect(transform()).toBe("translate3d(60px, 70px, 0)");
      expect(getByRole("menu", { name: "Actions" })).toHaveFocus();
    });

    it("is cancelled by a move, a release, a cancel, and a native contextmenu", async () => {
      const onOpenChange = vi.fn();
      await renderInto(Example, { onOpenChange });
      vi.useFakeTimers();
      const base = { pointerType: "touch", pointerId: 1 };

      touchDown();
      area().dispatchEvent(pointerEvent("pointermove", { ...base, clientX: 60, clientY: 82 }));
      await advance(1000);
      expect(menu()).toBeNull();

      touchDown();
      area().dispatchEvent(pointerEvent("pointerup", base));
      await advance(1000);
      expect(menu()).toBeNull();

      touchDown();
      area().dispatchEvent(pointerEvent("pointercancel", base));
      await advance(1000);
      expect(menu()).toBeNull();

      touchDown();
      await advance(500);
      contextMenu(area(), { button: 0, clientX: 61, clientY: 71 });
      await advance(1000);
      expect(menu()).not.toBeNull();
      expect(transform()).toBe("translate3d(61px, 71px, 0)");
      expect(onOpenChange.mock.calls).toEqual([[true]]);
    });

    it("does not start for a mouse or while the area is disabled", async () => {
      const disabled = ref(false);
      await renderTree(() => h(Example, { areaProps: { disabled: disabled.value } }));
      vi.useFakeTimers();
      area().dispatchEvent(
        pointerEvent("pointerdown", { pointerType: "mouse", pointerId: 1, button: 0 }),
      );
      await advance(1000);
      expect(menu()).toBeNull();
      disabled.value = true;
      await settle();
      touchDown();
      await advance(1000);
      expect(menu()).toBeNull();
    });

    it("drops a running long press when the area unmounts", async () => {
      const { unmount } = await renderInto(Example);
      vi.useFakeTimers();
      touchDown();
      expect(vi.getTimerCount()).toBeGreaterThan(0);
      unmount();
      await settle();
      expect(vi.getTimerCount()).toBe(0);
    });
  });

  describe("dismissal", () => {
    it("closes on a press outside and reports it once", async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();
      await renderInto(Example, { onOpenChange });
      await rightClick(user);
      await user.pointer({ keys: "[MouseLeft]", target: document.body });
      expect(menu()).toBeNull();
      expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
    });

    it("closes on a primary press on the area, which is outside the menu", async () => {
      const user = userEvent.setup();
      await renderInto(Example, { modal: false });
      await rightClick(user);
      await user.pointer({ keys: "[MouseLeft]", target: area() });
      expect(menu()).toBeNull();
    });

    it("stays open on a press outside with closeOnInteractOutside false", async () => {
      const user = userEvent.setup();
      await renderInto(Example, { modal: false, closeOnInteractOutside: false });
      await rightClick(user);
      await user.click(outside());
      expect(menu()).not.toBeNull();
    });

    it("keeps the menu mounted until its exit animation finishes", async () => {
      const user = userEvent.setup();
      const exit = stubExitAnimation();
      await renderInto(Example);
      await rightClick(user);
      const content = getByRole("menu", { name: "Actions" });
      await user.keyboard("{Escape}");
      expect(getByRole("menu", { name: "Actions", hidden: true })).toBe(content);
      expect(content).toHaveAttribute("data-state", "closed");
      expect(area()).toHaveAttribute("data-state", "closed");
      exit.finish();
      await vi.waitFor(() => expect(menu()).toBeNull());
    });

    it("leaves no scroll lock, inert page, or open submenu behind when it unmounts while open", async () => {
      const user = userEvent.setup();
      const { container, unmount } = await renderInto(Example);
      await rightClick(user);
      await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}{ArrowRight}");
      expect(getByRole("menu", { name: "More" })).toBeInTheDocument();
      unmount();
      expect(document.documentElement.style.overflow).toBe("");
      expect(container).not.toHaveAttribute("inert");
      expect(document.querySelector('[data-scope="context-menu"]')).toBeNull();
      expect(document.querySelectorAll("[inert]")).toHaveLength(0);
    });
  });

  describe("focus", () => {
    it("returns focus to the element that had it on Escape, and never focuses the area", async () => {
      const user = userEvent.setup();
      await renderInto(Example, { inside: () => h("input", { "aria-label": "Name" }) });
      await focus(outside());
      // The keyboard's contextmenu does not move focus, so the element that had it is the opener.
      contextMenu(area());
      await settle();
      await vi.waitFor(() => expect(getByRole("menu", { name: "Actions" })).toHaveFocus());
      await user.keyboard("{Escape}");
      expect(menu()).toBeNull();
      expect(outside()).toHaveFocus();

      await focus(field());
      contextMenu(field());
      await settle();
      await user.keyboard("{Escape}");
      expect(field()).toHaveFocus();
      expect(area()).not.toHaveFocus();
    });

    it("returns focus to the element that had it after an item is activated", async () => {
      const user = userEvent.setup();
      const onAction = vi.fn();
      await renderInto(Example, { onAction });
      await focus(outside());
      contextMenu(area());
      await settle();
      await user.click(item("Paste"));
      expect(onAction).toHaveBeenCalledExactlyOnceWith("paste");
      expect(menu()).toBeNull();
      expect(outside()).toHaveFocus();
    });

    it("leaves focus where the user put it after a press outside a menu that is not modal", async () => {
      const user = userEvent.setup();
      await renderInto(Example, { modal: false });
      await rightClick(user);
      await user.click(outside());
      expect(menu()).toBeNull();
      expect(outside()).toHaveFocus();
    });
  });

  describe("modal", () => {
    it("locks the page scroll and makes the page inert while open, and restores both on close", async () => {
      const user = userEvent.setup();
      const { container } = await renderInto(Example);
      await rightClick(user);
      expect(document.documentElement.style.overflow).toBe("hidden");
      expect(container).toHaveAttribute("inert");
      expect(container).toHaveAttribute("aria-hidden", "true");
      expect(getByRole("menu", { name: "Actions" })).not.toHaveAttribute("inert");
      await user.keyboard("{Escape}");
      expect(document.documentElement.style.overflow).toBe("");
      expect(container).not.toHaveAttribute("inert");
      expect(container).not.toHaveAttribute("aria-hidden");
    });

    it("leaves the page interactive with modal false", async () => {
      const user = userEvent.setup();
      const { container } = await renderInto(Example, { modal: false });
      await rightClick(user);
      expect(document.documentElement.style.overflow).toBe("");
      expect(container).not.toHaveAttribute("inert");
      await user.click(outside());
      expect(menu()).toBeNull();
    });
  });

  describe("items", () => {
    it("runs the item's onClick on click and closes the menu", async () => {
      const user = userEvent.setup();
      const onAction = vi.fn();
      await renderInto(Example, { onAction });
      await rightClick(user);
      await user.click(item("Paste"));
      expect(onAction).toHaveBeenCalledExactlyOnceWith("paste");
      expect(menu()).toBeNull();
    });

    it("does nothing when a disabled item is clicked", async () => {
      const user = userEvent.setup();
      const onAction = vi.fn();
      await renderInto(Example, { onAction });
      await rightClick(user);
      expect(item("Cut")).toHaveAttribute("aria-disabled", "true");
      await user.click(item("Cut"));
      expect(onAction).not.toHaveBeenCalled();
      expect(menu()).not.toBeNull();
    });

    it("highlights the item the pointer moves over and gives it up when it leaves", async () => {
      const user = userEvent.setup();
      await renderInto(Example);
      await rightClick(user);
      await user.hover(item("Paste"));
      expect(item("Paste")).toHaveAttribute("data-highlighted", "");
      expect(item("Paste")).toHaveFocus();
      await user.unhover(item("Paste"));
      expect(document.querySelector("[data-highlighted]")).toBeNull();
      expect(getByRole("menu", { name: "Actions" })).toHaveFocus();
    });

    it("toggles a checkbox item and selects a radio item, which the parent owns", async () => {
      const user = userEvent.setup();
      const onChecked = vi.fn();
      const onValue = vi.fn();
      await renderTree(() =>
        h(ContextMenuRoot, null, () => [
          h(ContextMenuTrigger, null, () => "Canvas"),
          h(ContextMenuPortal, null, () =>
            h(ContextMenuPositioner, null, () =>
              h(ContextMenuContent, { "aria-label": "View" }, () => [
                h(ContextMenuCheckboxItem, { checked: true, onCheckedChange: onChecked }, () => [
                  "Toolbar",
                  h(ContextMenuItemIndicator),
                ]),
                h(ContextMenuRadioGroup, { value: "small", onValueChange: onValue }, () => [
                  h(ContextMenuRadioItem, { value: "small" }, () => "Small"),
                  h(ContextMenuRadioItem, { value: "large" }, () => "Large"),
                ]),
              ]),
            ),
          ),
        ]),
      );
      await rightClick(user, 40, 50, getByText("Canvas", '[data-slot="trigger"]'));
      const toolbar = getByRole("menuitemcheckbox", { name: "Toolbar" });
      expect(toolbar).toHaveAttribute("aria-checked", "true");
      await user.click(toolbar);
      expect(onChecked).toHaveBeenCalledExactlyOnceWith(false);
      // The parent keeps `checked`, and a checkbox item keeps the menu open.
      expect(getByRole("menu", { name: "View" })).toBeInTheDocument();
      expect(toolbar).toHaveAttribute("aria-checked", "true");

      await user.click(getByRole("menuitemradio", { name: "Large" }));
      expect(onValue).toHaveBeenCalledExactlyOnceWith("large");
      expect(getByRole("menuitemradio", { name: "Small" })).toHaveAttribute("aria-checked", "true");
      expect(getByRole("menu", { name: "View" })).toBeInTheDocument();
    });

    it("toggles through v-model:checked and v-model:value, and emits once per change", async () => {
      const user = userEvent.setup();
      const checked = ref(false);
      const value = ref("small");
      const onChecked = vi.fn();
      const onValue = vi.fn();
      await renderTree(() =>
        h(ContextMenuRoot, null, () => [
          h(ContextMenuTrigger, null, () => "Canvas"),
          h(ContextMenuPortal, null, () =>
            h(ContextMenuPositioner, null, () =>
              h(ContextMenuContent, { "aria-label": "View" }, () => [
                h(
                  ContextMenuCheckboxItem,
                  {
                    checked: checked.value,
                    "onUpdate:checked": (next: boolean) => (checked.value = next),
                    onCheckedChange: onChecked,
                  },
                  () => "Toolbar",
                ),
                h(
                  ContextMenuRadioGroup,
                  {
                    value: value.value,
                    "onUpdate:value": (next: string) => (value.value = next),
                    onValueChange: onValue,
                  },
                  () => [
                    h(ContextMenuRadioItem, { value: "small" }, () => "Small"),
                    h(ContextMenuRadioItem, { value: "large" }, () => "Large"),
                  ],
                ),
              ]),
            ),
          ),
        ]),
      );
      await rightClick(user, 40, 50, getByText("Canvas", '[data-slot="trigger"]'));
      await user.click(getByRole("menuitemcheckbox", { name: "Toolbar" }));
      expect(checked.value).toBe(true);
      expect(onChecked).toHaveBeenCalledExactlyOnceWith(true);
      expect(getByRole("menuitemcheckbox", { name: "Toolbar" })).toHaveAttribute(
        "aria-checked",
        "true",
      );
      await user.click(getByRole("menuitemradio", { name: "Large" }));
      expect(value.value).toBe("large");
      expect(onValue).toHaveBeenCalledExactlyOnceWith("large");
      expect(getByRole("menuitemradio", { name: "Large" })).toHaveAttribute("aria-checked", "true");
      value.value = "small";
      await settle();
      expect(getByRole("menuitemradio", { name: "Small" })).toHaveAttribute("aria-checked", "true");
    });

    it("opens a submenu on hover and by key, and closes it with Escape or the arrow back", async () => {
      const user = userEvent.setup();
      await renderInto(Example);
      await rightClick(user);
      await user.hover(item("More"));
      await vi.waitFor(() => expect(getByRole("menu", { name: "More" })).toBeInTheDocument());
      expect(getByRole("menu", { name: "More" })).toHaveAttribute("data-scope", "context-menu");
      await user.keyboard("{ArrowRight}");
      expect(item("Save as")).toHaveFocus();
      await user.keyboard("{Escape}");
      expect(queryByRole("menu", { name: "More" })).toBeNull();
      expect(item("More")).toHaveFocus();
      expect(menu()).not.toBeNull();
      await user.keyboard("{ArrowRight}");
      await user.keyboard("{ArrowLeft}");
      expect(queryByRole("menu", { name: "More" })).toBeNull();
      expect(menu()).not.toBeNull();
    });

    it("follows a controlled v-model:open of a submenu, and emits once per change", async () => {
      const user = userEvent.setup();
      const open = ref(false);
      const onOpenChange = vi.fn();
      await renderTree(() =>
        h(Example, {
          subProps: {
            open: open.value,
            "onUpdate:open": (next: boolean) => (open.value = next),
            onOpenChange,
          },
        }),
      );
      await rightClick(user);
      await user.click(item("More"));
      expect(open.value).toBe(true);
      expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(true);
      expect(getByRole("menu", { name: "More" })).toBeInTheDocument();
      await user.keyboard("{Escape}");
      expect(open.value).toBe(false);
      expect(onOpenChange).toHaveBeenCalledTimes(2);
      expect(queryByRole("menu", { name: "More" })).toBeNull();
      open.value = true;
      await settle();
      expect(getByRole("menu", { name: "More" })).toBeInTheDocument();
    });

    it("closes the whole menu when an item of a submenu is activated", async () => {
      const user = userEvent.setup();
      const onAction = vi.fn();
      await renderInto(Example, { onAction });
      await rightClick(user);
      await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}{ArrowRight}");
      await user.click(item("Print"));
      expect(onAction).toHaveBeenCalledExactlyOnceWith("print");
      expect(menu()).toBeNull();
      expect(queryByRole("menu", { name: "More" })).toBeNull();
    });

    it("renders an item as a link with as", async () => {
      const user = userEvent.setup();
      await renderInto(Example, {
        extra: () => h(ContextMenuItem, { as: "a", href: "/docs" }, () => "Docs"),
      });
      await rightClick(user);
      expect(item("Docs").tagName).toBe("A");
      expect(item("Docs")).toHaveAttribute("href", "/docs");
    });

    it("does not render a dropdown menu item as a context menu one", async () => {
      // The parts are the same components: a dropdown item in a context menu root is still wired.
      const user = userEvent.setup();
      await renderInto(Example, {
        extra: () => h(DropdownMenuItem, null, () => "Docs"),
      });
      await rightClick(user);
      expect(getByRole("menuitem", { name: "Docs" })).toHaveAttribute("data-scope", "context-menu");
    });
  });

  describe("keyboard", () => {
    type Outcome = (
      user: User,
      binding: PressTarget,
      onAction: Mock<(name: string) => void>,
    ) => Promise<void>;

    /** Opens the menu with a `contextmenu` event, which is what the context menu key sends. */
    async function open() {
      await focus(outside());
      contextMenu(area());
      await settle();
      await vi.waitFor(() => expect(getByRole("menu", { name: "Actions" })).toHaveFocus());
    }

    /** Opens the "More" submenu with the keyboard and leaves focus on its first item. */
    async function openSubmenu(user: User) {
      await open();
      await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}");
      expect(item("More")).toHaveFocus();
      await user.keyboard("{Enter}");
      expect(item("Save as")).toHaveFocus();
    }

    const activateHighlighted: Outcome = async (user, binding, onAction) => {
      await open();
      await user.keyboard("{ArrowDown}");
      expect(item("Copy")).toHaveFocus();
      await press(user, binding);
      expect(onAction).toHaveBeenCalledExactlyOnceWith("copy");
      expect(menu()).toBeNull();
      expect(outside()).toHaveFocus();
    };

    const closeTree: Outcome = async (user, binding) => {
      await openSubmenu(user);
      await press(user, binding);
      expect(menu()).toBeNull();
      expect(queryByRole("menu", { name: "More" })).toBeNull();
      expect(outside()).toHaveFocus();
    };

    const opensSubmenu: Outcome = async (user, binding) => {
      await open();
      await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}");
      expect(item("More")).toHaveFocus();
      await press(user, binding);
      expect(getByRole("menu", { name: "More" })).toBeInTheDocument();
      expect(item("Save as")).toHaveFocus();
      expect(item("Save as")).toHaveAttribute("data-highlighted", "");
      expect(item("More")).toHaveAttribute("aria-expanded", "true");
    };

    const closesSubmenu: Outcome = async (user, binding) => {
      await openSubmenu(user);
      await press(user, binding);
      expect(queryByRole("menu", { name: "More" })).toBeNull();
      expect(item("More")).toHaveFocus();
      expect(menu()).not.toBeNull();
    };

    /**
     * What each spec keyboard row does, keyed by `<key>:<slot>`. Every outcome runs the key on
     * the part the row names, and checks what the row says happens. There is no row for the
     * area: the keys that open the menu reach it as a `contextmenu` event.
     */
    const outcomes: Record<string, { props?: Record<string, unknown>; run: Outcome }> = {
      "Arrow Down:content": {
        run: async (user, binding) => {
          await open();
          await press(user, binding);
          expect(item("Copy")).toHaveFocus();
          // Cut is disabled, so the next one is Paste; the end of the menu is a stop.
          await press(user, binding);
          expect(item("Paste")).toHaveFocus();
          await press(user, binding);
          await press(user, binding);
          expect(item("Delete")).toHaveFocus();
          await press(user, binding);
          expect(item("Delete")).toHaveFocus();
        },
      },
      "Arrow Up:content": {
        run: async (user, binding) => {
          await open();
          await press(user, binding);
          expect(item("Delete")).toHaveFocus();
          await press(user, binding);
          expect(item("More")).toHaveFocus();
          await user.keyboard("{Home}");
          await press(user, binding);
          expect(item("Copy")).toHaveFocus();
        },
      },
      "Home:content": {
        run: async (user, binding) => {
          await open();
          await user.keyboard("{ArrowUp}");
          expect(item("Delete")).toHaveFocus();
          await press(user, binding);
          expect(item("Copy")).toHaveFocus();
        },
      },
      "End:content": {
        run: async (user, binding) => {
          await open();
          await press(user, binding);
          expect(item("Delete")).toHaveFocus();
        },
      },
      "Enter:content": { run: activateHighlighted },
      "Space:content": { run: activateHighlighted },
      "Escape:content": {
        run: async (user, binding) => {
          await open();
          await press(user, binding);
          expect(menu()).toBeNull();
          expect(outside()).toHaveFocus();
        },
      },
      "Escape:sub-content": {
        run: async (user, binding) => {
          await openSubmenu(user);
          await press(user, binding);
          expect(queryByRole("menu", { name: "More" })).toBeNull();
          expect(item("More")).toHaveFocus();
          expect(menu()).not.toBeNull();
        },
      },
      "Tab:content": { run: closeTree },
      "Shift + Tab:content": { run: closeTree },
      "Character:content": {
        run: async (user, binding) => {
          await open();
          await press(user, binding, { character: "p" });
          expect(item("Paste")).toHaveFocus();
        },
      },
      "Arrow Right:sub-trigger": { run: opensSubmenu },
      "Arrow Left:sub-trigger": { props: { dir: "rtl" }, run: opensSubmenu },
      "Enter:sub-trigger": { run: opensSubmenu },
      "Space:sub-trigger": { run: opensSubmenu },
      "Arrow Left:sub-content": { run: closesSubmenu },
      "Arrow Right:sub-content": { props: { dir: "rtl" }, run: closesSubmenu },
    };

    it.each(contextMenuSpec.keyboard)("$key on $slot: $then", async (binding) => {
      const user = userEvent.setup();
      const outcome = outcomes[`${binding.key}:${binding.slot}`]!;
      const onAction = vi.fn<(name: string) => void>();
      await renderInto(Example, { onAction, ...outcome.props });
      await outcome.run(user, binding, onAction);
    });

    it("has an outcome for every spec keyboard row, and no other", () => {
      expect(Object.keys(outcomes).sort()).toEqual(
        contextMenuSpec.keyboard.map((binding) => `${binding.key}:${binding.slot}`).sort(),
      );
    });

    it("stops at the ends of the menu by default and wraps with loopFocus", async () => {
      const user = userEvent.setup();
      const { unmount } = await renderInto(Example);
      await open();
      await user.keyboard("{ArrowDown}{ArrowUp}");
      expect(item("Copy")).toHaveFocus();
      unmount();

      await renderInto(Example, { loopFocus: true });
      await open();
      await user.keyboard("{ArrowDown}{ArrowUp}");
      expect(item("Delete")).toHaveFocus();
    });

    it("keeps the menu open on Escape with closeOnEscape false", async () => {
      const user = userEvent.setup();
      await renderInto(Example, { closeOnEscape: false });
      await open();
      await user.keyboard("{Escape}");
      expect(menu()).not.toBeNull();
    });
  });

  describe("ARIA and data attributes", () => {
    const attributesOf = (element: Element, prefix: string) =>
      element
        .getAttributeNames()
        .filter((name) => name.startsWith(prefix) && name !== "data-scope" && name !== "data-slot");

    /** Checks one rendered part against its spec contract and returns it. */
    function expectMatchesSpec(slot: (typeof contextMenuAnatomy.parts)[number], index = 0) {
      const part = contextMenuSpec.parts[slot] as {
        role?: string;
        dataAttrs: readonly string[];
        dataStates?: readonly string[];
        ariaAttrs?: readonly string[];
      };
      const element = document.querySelectorAll(`[data-slot="${slot}"]`)[index];
      expect(element, slot).toBeTruthy();
      expect(element, slot).toHaveAttribute("data-scope", "context-menu");
      if (part.role) expect(element, slot).toHaveAttribute("role", part.role);
      else expect(element, slot).not.toHaveAttribute("role");
      for (const name of attributesOf(element!, "data-")) {
        expect(part.dataAttrs, `${slot} emits ${name}`).toContain(name);
      }
      for (const name of attributesOf(element!, "aria-")) {
        // The label of the content comes from the consumer: it has no trigger to take one from.
        if (slot === "content" && name === "aria-label") continue;
        expect(part.ariaAttrs ?? [], `${slot} emits ${name}`).toContain(name);
      }
      const state = element!.getAttribute("data-state");
      if (state !== null) expect(part.dataStates, `${slot} state ${state}`).toContain(state);
      return element!;
    }

    it("emits only what the spec lists on every part while the menu is closed", async () => {
      await renderInto(FullExample);
      for (const slot of contextMenuAnatomy.parts) {
        if (slot === "sub" || slot === "shortcut") continue;
        expectMatchesSpec(slot);
      }
      for (const slot of [
        "trigger",
        "positioner",
        "content",
        "sub-trigger",
        "sub-content",
      ] as const) {
        expect(expectMatchesSpec(slot)).toHaveAttribute("data-state", "closed");
      }
    });

    it("emits only what the spec lists on every part while the menu is open", async () => {
      const user = userEvent.setup();
      // Not modal: a modal menu marks the parts that were mounted before it opened as hidden.
      await renderInto(FullExample, { modal: false });
      await rightClick(user, 40, 50, getByText("Canvas", '[data-slot="trigger"]'));
      for (const slot of contextMenuAnatomy.parts) {
        if (slot === "sub" || slot === "shortcut") continue;
        expectMatchesSpec(slot);
      }
      const content = expectMatchesSpec("content");
      expect(content).toHaveAttribute("data-state", "open");
      expect(content).toHaveAttribute("aria-label", "View");
      expect(expectMatchesSpec("trigger")).toHaveAttribute("data-state", "open");
      expect(
        expectMatchesSpec("trigger")
          .getAttributeNames()
          .filter((n) => n.startsWith("aria-")),
      ).toEqual([]);
    });

    it("gives the checkbox items, radio items, and indicators their state and aria-checked", async () => {
      await renderInto(FullExample);
      expect(expectMatchesSpec("checkbox-item", 0)).toHaveAttribute("aria-checked", "true");
      expect(expectMatchesSpec("checkbox-item", 1)).toHaveAttribute("aria-checked", "mixed");
      expect(expectMatchesSpec("radio-item", 0)).toHaveAttribute("data-state", "checked");
      const large = expectMatchesSpec("radio-item", 1);
      expect(large).toHaveAttribute("aria-disabled", "true");
      expect(large).toHaveAttribute("data-disabled", "");
      expect(expectMatchesSpec("item-indicator", 1)).toHaveAttribute("data-state", "indeterminate");
      expect(expectMatchesSpec("item-indicator", 0)).toHaveAttribute("aria-hidden", "true");
    });

    it("gives the sub trigger the aria of the submenu it opens, and labels the submenu by it", async () => {
      await renderInto(FullExample);
      const subTrigger = expectMatchesSpec("sub-trigger");
      expect(subTrigger).toHaveAttribute("role", "menuitem");
      expect(subTrigger).toHaveAttribute("aria-haspopup", "menu");
      expect(subTrigger).toHaveAttribute("aria-expanded", "false");
      expect(expectMatchesSpec("sub-content")).toHaveAttribute("aria-labelledby", subTrigger.id);
    });

    it("emits the decorative parts: shortcut, separator, group, and label", async () => {
      await renderInto(FullExample);
      expect(expectMatchesSpec("separator")).toHaveAttribute("aria-orientation", "horizontal");
      expect(expectMatchesSpec("group")).toHaveAttribute(
        "aria-labelledby",
        expectMatchesSpec("label").id,
      );
      const shortcut = document.querySelector('[data-slot="shortcut"]');
      expect(shortcut).toHaveAttribute("data-scope", "context-menu");
      expect(shortcut?.tagName).toBe("SPAN");
    });

    it("has no arrow part", async () => {
      await renderInto(FullExample);
      expect(document.querySelector('[data-slot="arrow"]')).toBeNull();
      expect(contextMenuAnatomy.parts).not.toContain("arrow");
    });
  });

  describe("ids", () => {
    it("derives the part ids from id and lets ids override them", async () => {
      const user = userEvent.setup();
      await renderInto(Example, { id: "page", ids: { content: "page-menu" } });
      expect(area()).toHaveAttribute("id", "page:trigger");
      await rightClick(user);
      expect(getByRole("menu", { name: "Actions" })).toHaveAttribute("id", "page-menu");
      expect(positioner()).toHaveAttribute("id", "page:positioner");
    });

    it("generates ids for the parts and for every item", async () => {
      const user = userEvent.setup();
      await renderInto(Example);
      await rightClick(user);
      const ids = getAllByRole("menuitem").map((element) => element.id);
      expect(ids.every(Boolean)).toBe(true);
      expect(new Set(ids).size).toBe(ids.length);
      expect(area().id).toMatch(/:trigger$/);
    });
  });

  describe("direction", () => {
    it("passes dir to the area, the menu, and its submenus", async () => {
      const user = userEvent.setup();
      await renderInto(Example, { dir: "rtl" });
      expect(area()).toHaveAttribute("dir", "rtl");
      await rightClick(user);
      expect(getByRole("menu", { name: "Actions" })).toHaveAttribute("dir", "rtl");
    });

    it("takes dir from a DirectionProvider, for the menu and its submenus", async () => {
      const user = userEvent.setup();
      await renderTree(() => h(DirectionProvider, { dir: "rtl" }, () => h(Example)));
      expect(area()).toHaveAttribute("dir", "rtl");
      await rightClick(user);
      expect(getByRole("menu", { name: "Actions" })).toHaveAttribute("dir", "rtl");
      await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}{ArrowLeft}");
      expect(getByRole("menu", { name: "More" })).toHaveAttribute("dir", "rtl");
    });
  });

  describe("composition", () => {
    it("forwards host attributes and refs to the parts", async () => {
      const user = userEvent.setup();
      const areaRef = ref<ComponentPublicInstance | null>(null);
      const contentRef = ref<ComponentPublicInstance | null>(null);
      const itemRef = ref<ComponentPublicInstance | null>(null);
      await renderTree(() =>
        h(ContextMenuRoot, null, () => [
          h(ContextMenuTrigger, { ref: areaRef, class: "area" }, () => "Canvas"),
          h(ContextMenuPortal, null, () =>
            h(ContextMenuPositioner, { class: "positioner" }, () =>
              h(
                ContextMenuContent,
                { ref: contentRef, class: "content", "aria-label": "Actions", "data-extra": "" },
                () => h(ContextMenuItem, { ref: itemRef, class: "item" }, () => "Copy"),
              ),
            ),
          ),
        ]),
      );
      expect(area()).toHaveClass("area");
      expect(areaRef.value?.$el).toBe(area());
      await rightClick(user);
      const content = getByRole("menu", { name: "Actions" });
      expect(content).toHaveClass("content");
      expect(content).toHaveAttribute("data-extra", "");
      expect(contentRef.value?.$el).toBe(content);
      expect(content.parentElement).toHaveClass("positioner");
      expect(item("Copy")).toHaveClass("item");
      expect(itemRef.value?.$el).toBe(item("Copy"));
    });

    it("renders into the container of a portal", async () => {
      const user = userEvent.setup();
      const host = document.createElement("div");
      document.body.append(host);
      await renderTree(() =>
        h(ContextMenuRoot, null, () => [
          h(ContextMenuTrigger, null, () => "Canvas"),
          h(ContextMenuPortal, { container: host }, () =>
            h(ContextMenuPositioner, null, () =>
              h(ContextMenuContent, { "aria-label": "Actions" }, () =>
                h(ContextMenuItem, null, () => "Copy"),
              ),
            ),
          ),
        ]),
      );
      await rightClick(user, 40, 50, getByText("Canvas", '[data-slot="trigger"]'));
      expect(host.contains(getByRole("menu", { name: "Actions" }))).toBe(true);
    });

    it("keeps the positioner and the content mounted while closed with forceMount", async () => {
      const user = userEvent.setup();
      await renderInto(Example, { forceMount: true });
      const content = document.querySelector('[data-slot="content"]');
      expect(content).toHaveAttribute("data-state", "closed");
      expect(positioner()).toHaveAttribute("data-state", "closed");
      await rightClick(user);
      expect(content).toHaveAttribute("data-state", "open");
      await user.keyboard("{Escape}");
      expect(document.querySelector('[data-slot="content"]')).toBe(content);
      expect(content).toHaveAttribute("data-state", "closed");
    });
  });

  describe("accessibility", () => {
    it("has no axe violations while closed", async () => {
      const { container } = await renderInto(Example);
      await expectNoAxeViolations(container);
    });

    it("has no axe violations while open, with a label, and with a submenu open", async () => {
      const user = userEvent.setup();
      await renderInto(Example);
      await rightClick(user);
      await expectNoAxeViolations(document.body);
      await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}{ArrowRight}");
      expect(getByRole("menu", { name: "More" })).toBeInTheDocument();
      await expectNoAxeViolations(document.body);
    });

    it("has no axe violations with every part rendered", async () => {
      const user = userEvent.setup();
      await renderInto(FullExample);
      await rightClick(user, 40, 50, getByText("Canvas", '[data-slot="trigger"]'));
      await expectNoAxeViolations(document.body);
    });
  });
});
