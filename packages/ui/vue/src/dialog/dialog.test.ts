import { mount } from "@vue/test-utils";
import userEvent from "@testing-library/user-event";
import { defineComponent, h, type Component } from "vue";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  DialogClose as DialogClosePart,
  DialogDescription as DialogDescriptionPart,
  DialogFooter as DialogFooterPart,
  DialogHeader as DialogHeaderPart,
  DialogRoot,
  DialogTitle as DialogTitlePart,
  DialogTrigger as DialogTriggerPart,
} from "@kimak/headless-vue";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  dialogContentAttrs,
  useDialog,
} from "./index.js";

const Example = defineComponent({
  name: "DialogSugarExample",
  props: {
    showCloseButton: { type: Boolean, default: undefined },
    closeLabel: String,
    defaultOpen: { type: Boolean, default: undefined },
  },
  setup(props) {
    return () =>
      h(Dialog, { defaultOpen: props.defaultOpen }, () => [
        h(DialogTrigger, null, () => "Edit profile"),
        h(
          DialogContent,
          { showCloseButton: props.showCloseButton, closeLabel: props.closeLabel, class: "panel" },
          () => [
            h(DialogHeader, null, () => [
              h(DialogTitle, null, () => "Profile"),
              h(DialogDescription, null, () => "Change your name."),
            ]),
            h("input", { "aria-label": "Name" }),
            h(DialogFooter, null, () => h(DialogClose, null, () => "Cancel")),
          ],
        ),
      ]);
  },
});

// A non-modal dialog next to a page element, to press on the page behind it.
const NonModalExample = defineComponent({
  name: "DialogSugarNonModalExample",
  setup() {
    return () => [
      h(Dialog, { modal: false }, () => [
        h(DialogTrigger, null, () => "Edit profile"),
        h(DialogContent, { "aria-label": "Profile" }),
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

const trigger = () => button("Edit profile");
const dialog = () => document.querySelector<HTMLElement>('[role="dialog"]');
const overlay = () => document.querySelector<HTMLElement>('[data-slot="overlay"]');
// The element the test app is mounted into.
const host = () => document.querySelector<HTMLElement>("[data-v-app]") as HTMLElement;
const corner = () => document.querySelector<HTMLElement>('[role="dialog"] > [data-slot="close"]');

function button(name: string): HTMLElement {
  const match = Array.from(document.querySelectorAll<HTMLElement>("button")).find(
    (node) => (node.textContent?.trim() || node.getAttribute("aria-label")) === name,
  );
  if (!match) throw new Error(`No button named ${name}`);
  return match;
}

describe("Dialog sugar", () => {
  it("exposes each part as a flat export and a namespace member", () => {
    expect(Dialog.Root).toBe(DialogRoot);
    expect(Dialog.Trigger).toBe(DialogTrigger);
    expect(Dialog.Content).toBe(DialogContent);
    expect(Dialog.Header).toBe(DialogHeader);
    expect(Dialog.Footer).toBe(DialogFooter);
    expect(Dialog.Title).toBe(DialogTitle);
    expect(Dialog.Description).toBe(DialogDescription);
    expect(Dialog.Close).toBe(DialogClose);
    expect(DialogTrigger).toBe(DialogTriggerPart);
    expect(DialogHeader).toBe(DialogHeaderPart);
    expect(DialogFooter).toBe(DialogFooterPart);
    expect(DialogTitle).toBe(DialogTitlePart);
    expect(DialogDescription).toBe(DialogDescriptionPart);
    expect(DialogClose).toBe(DialogClosePart);
    expect(DialogRoot).not.toHaveProperty("Trigger");
  });

  it("bundles the portal, the overlay, and the content", async () => {
    const user = userEvent.setup();
    render(Example);
    await user.click(trigger());

    const content = dialog() as HTMLElement;
    expect(content).toHaveAccessibleName("Profile");
    expect(content).toHaveAccessibleDescription("Change your name.");
    expect(content).toHaveClass("panel");
    expect(host().contains(content)).toBe(false);
    expect(content.parentElement).toBe(document.body);
    expect(overlay()?.parentElement).toBe(document.body);
    expect(overlay()).toHaveAttribute("data-state", "open");
  });

  it("renders no overlay while the dialog is not modal", async () => {
    const user = userEvent.setup();
    render(NonModalExample);
    const onOutsideClick = vi.fn();
    const outside = button("Outside");
    outside.addEventListener("click", onOutsideClick);

    await user.click(trigger());
    expect(dialog()).not.toBeNull();
    expect(overlay()).toBeNull();

    // The page behind is usable: the press closes the dialog and reaches the element.
    await user.click(outside);
    expect(dialog()).toBeNull();
    expect(onOutsideClick).toHaveBeenCalledTimes(1);
  });

  it("renders an empty close button after the children, named by closeLabel", async () => {
    const user = userEvent.setup();
    render(Example);
    await user.click(trigger());

    const content = dialog() as HTMLElement;
    const close = button("Close");
    expect(close).toHaveAttribute("data-slot", "close");
    expect(close).toBeEmptyDOMElement();
    expect(content.lastElementChild).toBe(close);

    await user.click(close);
    expect(dialog()).toBeNull();
    expect(trigger()).toHaveFocus();
  });

  it("names the close button with closeLabel", async () => {
    const user = userEvent.setup();
    render(Example, { closeLabel: "Dismiss" });
    await user.click(trigger());
    expect(button("Dismiss")).toBeInTheDocument();
    expect(() => button("Close")).toThrow();
  });

  it("omits the close button with showCloseButton false", async () => {
    const user = userEvent.setup();
    render(Example, { showCloseButton: false });
    await user.click(trigger());
    expect(corner()).toBeNull();
    expect(() => button("Close")).toThrow();
    expect(dialog()?.querySelectorAll("button")).toHaveLength(1);
    expect(button("Cancel")).toBeInTheDocument();
  });

  it("renders the header and the footer as layout parts around the content's body", async () => {
    const user = userEvent.setup();
    render(Example);
    await user.click(trigger());
    const content = dialog() as HTMLElement;
    const header = content.querySelector('[data-slot="header"]');
    const footer = content.querySelector('[data-slot="footer"]');
    expect(header).toContainElement(content.querySelector("h2"));
    expect(footer).toContainElement(button("Cancel"));
    expect(header).toHaveAttribute("data-scope", "dialog");
  });

  it("closes through useDialog", async () => {
    const user = userEvent.setup();
    const Confirm = defineComponent({
      setup() {
        const getDialog = useDialog();
        return () =>
          h("button", { type: "button", onClick: () => getDialog().setOpen(false) }, "Confirm");
      },
    });
    render(
      defineComponent({
        setup() {
          return () =>
            h(Dialog, null, () => [
              h(Dialog.Trigger, null, () => "Edit profile"),
              h(Dialog.Content, { showCloseButton: false, "aria-label": "Confirm" }, () =>
                h(Confirm),
              ),
            ]);
        },
      }) as unknown as typeof Example,
    );
    await user.click(trigger());
    await user.click(button("Confirm"));
    expect(dialog()).toBeNull();
  });

  it("forwards attributes to the overlay through overlayProps", async () => {
    const user = userEvent.setup();
    render(
      defineComponent({
        setup() {
          return () =>
            h(Dialog, null, () => [
              h(DialogTrigger, null, () => "Edit profile"),
              h(DialogContent, { "aria-label": "Overlay", overlayProps: { class: "backdrop" } }),
            ]);
        },
      }) as unknown as typeof Example,
    );
    await user.click(trigger());
    expect(overlay()).toHaveClass("backdrop");
  });

  it("exposes look-only content attrs", () => {
    expect(dialogContentAttrs()).toEqual({ "data-scope": "dialog", "data-slot": "content" });
  });
});
