import { mount } from "@vue/test-utils";
import userEvent from "@testing-library/user-event";
import { defineComponent, h, nextTick, type Component, type PropType } from "vue";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  SheetClose as SheetClosePart,
  SheetDescription as SheetDescriptionPart,
  SheetFooter as SheetFooterPart,
  SheetHeader as SheetHeaderPart,
  SheetRoot,
  SheetTitle as SheetTitlePart,
  SheetTrigger as SheetTriggerPart,
} from "@kimak/headless-vue";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  sheetContentAttrs,
  sheetSides,
  useSheet,
  type SheetSide,
} from "./index.js";

const Example = defineComponent({
  name: "SheetSugarExample",
  props: {
    side: String as PropType<SheetSide>,
    showCloseButton: { type: Boolean, default: undefined },
    closeLabel: String,
    defaultOpen: { type: Boolean, default: undefined },
  },
  setup(props) {
    return () =>
      h(Sheet, { defaultOpen: props.defaultOpen }, () => [
        h(SheetTrigger, null, () => "Open filters"),
        h(
          SheetContent,
          {
            side: props.side,
            showCloseButton: props.showCloseButton,
            closeLabel: props.closeLabel,
            class: "panel",
          },
          () => [
            h(SheetHeader, null, () => [
              h(SheetTitle, null, () => "Filters"),
              h(SheetDescription, null, () => "Narrow the results."),
            ]),
            h("input", { "aria-label": "Query" }),
            h(SheetFooter, null, () => h(SheetClose, null, () => "Done")),
          ],
        ),
      ]);
  },
});

// A non-modal sheet next to a page element, to press on the page behind it.
const NonModalExample = defineComponent({
  name: "SheetSugarNonModalExample",
  setup() {
    return () => [
      h(Sheet, { modal: false }, () => [
        h(SheetTrigger, null, () => "Open filters"),
        h(SheetContent, { "aria-label": "Filters" }),
      ]),
      h("button", { type: "button" }, "Outside"),
    ];
  },
});

let unmount: (() => void) | undefined;

function render(component: Component, props: Record<string, unknown> = {}) {
  const wrapper = mount(component, { props, attachTo: document.body });
  unmount = () => wrapper.unmount();
  return wrapper;
}

afterEach(() => {
  unmount?.();
  unmount = undefined;
});

function button(name: string): HTMLElement {
  const match = Array.from(document.querySelectorAll<HTMLElement>("button")).find(
    (node) => (node.textContent?.trim() || node.getAttribute("aria-label")) === name,
  );
  if (!match) throw new Error(`No button named ${name}`);
  return match;
}

// The trigger is hidden from the accessibility tree while the modal is open, so find it by text.
const trigger = () => button("Open filters");
const sheet = () => document.querySelector<HTMLElement>('[role="dialog"]');
const overlay = () => document.querySelector<HTMLElement>('[data-slot="overlay"]');
// The element the test app is mounted into.
const host = () => document.querySelector<HTMLElement>("[data-v-app]") as HTMLElement;
const corner = () => document.querySelector<HTMLElement>('[role="dialog"] > [data-slot="close"]');

const open = (user: ReturnType<typeof userEvent.setup>) => user.click(trigger());

describe("Sheet sugar", () => {
  it("exposes each part as a flat export and a namespace member", () => {
    expect(Sheet.Root).toBe(SheetRoot);
    expect(Sheet.Trigger).toBe(SheetTrigger);
    expect(Sheet.Content).toBe(SheetContent);
    expect(Sheet.Header).toBe(SheetHeader);
    expect(Sheet.Footer).toBe(SheetFooter);
    expect(Sheet.Title).toBe(SheetTitle);
    expect(Sheet.Description).toBe(SheetDescription);
    expect(Sheet.Close).toBe(SheetClose);
    expect(SheetTrigger).toBe(SheetTriggerPart);
    expect(SheetHeader).toBe(SheetHeaderPart);
    expect(SheetFooter).toBe(SheetFooterPart);
    expect(SheetTitle).toBe(SheetTitlePart);
    expect(SheetDescription).toBe(SheetDescriptionPart);
    expect(SheetClose).toBe(SheetClosePart);
    expect(SheetRoot).not.toHaveProperty("Trigger");
  });

  it("bundles the portal, the overlay, and the content", async () => {
    const user = userEvent.setup();
    render(Example);
    await open(user);

    const content = sheet() as HTMLElement;
    expect(content).toHaveAccessibleName("Filters");
    expect(content).toHaveAccessibleDescription("Narrow the results.");
    expect(content).toHaveClass("panel");
    expect(content).toHaveAttribute("data-scope", "sheet");
    expect(host().contains(content)).toBe(false);
    expect(content.parentElement).toBe(document.body);
    expect(overlay()?.parentElement).toBe(document.body);
    expect(overlay()).toHaveAttribute("data-state", "open");
  });

  it("writes data-side on the content and defaults it to right", async () => {
    const user = userEvent.setup();
    render(Example);
    await open(user);
    expect(sheet()).toHaveAttribute("data-side", "right");
  });

  it.each(sheetSides)("writes data-side=%s on the content", async (side) => {
    const user = userEvent.setup();
    render(Example, { side });
    await open(user);
    expect(sheet()).toHaveAttribute("data-side", side);
  });

  it("lets a data-side attribute passed directly win over side", async () => {
    const user = userEvent.setup();
    render(
      defineComponent({
        setup() {
          return () =>
            h(Sheet, null, () => [
              h(SheetTrigger, null, () => "Open filters"),
              h(SheetContent, { side: "left", "data-side": "top", "aria-label": "Filters" }),
            ]);
        },
      }),
    );
    await open(user);
    expect(sheet()).toHaveAttribute("data-side", "top");
  });

  it("renders no overlay while the sheet is not modal", async () => {
    const user = userEvent.setup();
    render(NonModalExample);
    const onOutsideClick = vi.fn();
    const outside = button("Outside");
    outside.addEventListener("click", onOutsideClick);

    await open(user);
    expect(sheet()).not.toBeNull();
    expect(overlay()).toBeNull();

    // The page behind is usable: the press closes the sheet and reaches the element.
    await user.click(outside);
    expect(sheet()).toBeNull();
    expect(onOutsideClick).toHaveBeenCalledTimes(1);
  });

  it("renders an empty close button after the children, named by closeLabel", async () => {
    const user = userEvent.setup();
    render(Example);
    await open(user);

    const content = sheet() as HTMLElement;
    const close = button("Close");
    expect(close).toHaveAttribute("data-slot", "close");
    expect(close).toBeEmptyDOMElement();
    expect(content.lastElementChild).toBe(close);

    await user.click(close);
    expect(sheet()).toBeNull();
    expect(trigger()).toHaveFocus();
  });

  it("names the close button with closeLabel", async () => {
    const user = userEvent.setup();
    render(Example, { closeLabel: "Dismiss" });
    await open(user);
    expect(button("Dismiss")).toBeInTheDocument();
    expect(() => button("Close")).toThrow();
  });

  it("omits the close button with showCloseButton false", async () => {
    const user = userEvent.setup();
    render(Example, { showCloseButton: false });
    await open(user);
    expect(corner()).toBeNull();
    expect(() => button("Close")).toThrow();
    expect(sheet()?.querySelectorAll("button")).toHaveLength(1);
    expect(button("Done")).toBeInTheDocument();
  });

  it("renders the header and the footer as layout parts around the content's body", async () => {
    const user = userEvent.setup();
    render(Example);
    await open(user);
    const content = sheet() as HTMLElement;
    const header = content.querySelector('[data-slot="header"]');
    const footer = content.querySelector('[data-slot="footer"]');
    expect(header).toContainElement(content.querySelector("h2"));
    expect(footer).toContainElement(button("Done"));
    expect(header).toHaveAttribute("data-scope", "sheet");
  });

  it("closes through useSheet", async () => {
    const user = userEvent.setup();
    const Apply = defineComponent({
      setup() {
        const getSheet = useSheet();
        return () =>
          h("button", { type: "button", onClick: () => getSheet().setOpen(false) }, "Apply");
      },
    });
    render(
      defineComponent({
        setup() {
          return () =>
            h(Sheet, null, () => [
              h(Sheet.Trigger, null, () => "Open filters"),
              h(Sheet.Content, { showCloseButton: false, "aria-label": "Apply" }, () => h(Apply)),
            ]);
        },
      }),
    );
    await open(user);
    await user.click(button("Apply"));
    expect(sheet()).toBeNull();
  });

  it("forwards attributes to the overlay through overlayProps", async () => {
    const user = userEvent.setup();
    render(
      defineComponent({
        setup() {
          return () =>
            h(Sheet, null, () => [
              h(SheetTrigger, null, () => "Open filters"),
              h(SheetContent, { "aria-label": "Overlay", overlayProps: { class: "backdrop" } }),
            ]);
        },
      }),
    );
    await open(user);
    expect(overlay()).toHaveClass("backdrop");
  });

  it("keeps the content mounted while closed with forceMount, and honors as", async () => {
    render(
      defineComponent({
        setup() {
          return () =>
            h(Sheet, null, () => [
              h(SheetTrigger, null, () => "Open filters"),
              h(SheetContent, { forceMount: true, as: "aside", "aria-label": "Mounted" }),
            ]);
        },
      }),
    );
    await nextTick();
    const content = sheet();
    expect(content?.tagName).toBe("ASIDE");
    expect(content).toHaveAttribute("data-state", "closed");
    expect(overlay()).toHaveAttribute("data-state", "closed");
  });

  it("supports v-model:open", async () => {
    const user = userEvent.setup();
    const onUpdate = vi.fn();
    render(
      defineComponent({
        setup() {
          return () =>
            h(Sheet, { "onUpdate:open": onUpdate }, () => [
              h(SheetTrigger, null, () => "Open filters"),
              h(SheetContent, { "aria-label": "Filters" }),
            ]);
        },
      }),
    );
    await open(user);
    await user.keyboard("{Escape}");
    expect(onUpdate.mock.calls).toEqual([[true], [false]]);
  });

  it("exposes look-only content attrs", () => {
    expect(sheetContentAttrs()).toEqual({
      "data-scope": "sheet",
      "data-slot": "content",
      "data-side": "right",
    });
    expect(sheetContentAttrs({ side: "bottom" })["data-side"]).toBe("bottom");
  });
});
