import { mount } from "@vue/test-utils";
import userEvent from "@testing-library/user-event";
import { defineComponent, h, nextTick, type Component } from "vue";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AlertDialogDescription as AlertDialogDescriptionPart,
  AlertDialogFooter as AlertDialogFooterPart,
  AlertDialogHeader as AlertDialogHeaderPart,
  AlertDialogRoot,
  AlertDialogTitle as AlertDialogTitlePart,
  AlertDialogTrigger as AlertDialogTriggerPart,
} from "@kimak/headless-vue";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  alertDialogActionAttrs,
  alertDialogCancelAttrs,
  alertDialogContentAttrs,
  useAlertDialog,
} from "./index.js";

const Example = defineComponent({
  name: "AlertDialogSugarExample",
  props: {
    defaultOpen: { type: Boolean, default: undefined },
    onAction: Function,
    actionProps: Object,
    cancelProps: Object,
  },
  setup(props) {
    return () =>
      h(AlertDialog, { defaultOpen: props.defaultOpen }, () => [
        h(AlertDialogTrigger, null, () => "Delete account"),
        h(AlertDialogContent, { class: "panel" }, () => [
          h(AlertDialogHeader, null, () => [
            h(AlertDialogTitle, null, () => "Are you sure?"),
            h(AlertDialogDescription, null, () => "This cannot be undone."),
          ]),
          h(AlertDialogFooter, null, () => [
            h(AlertDialogCancel, { ...props.cancelProps }, () => "Keep"),
            h(AlertDialogAction, { onClick: props.onAction, ...props.actionProps }, () => "Delete"),
          ]),
        ]),
      ]);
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
const trigger = () => button("Delete account");
const alertDialog = () => document.querySelector<HTMLElement>('[role="alertdialog"]');
const overlay = () => document.querySelector<HTMLElement>('[data-slot="overlay"]');
// The element the test app is mounted into.
const host = () => document.querySelector<HTMLElement>("[data-v-app]") as HTMLElement;

const open = (user: ReturnType<typeof userEvent.setup>) => user.click(trigger());

describe("AlertDialog sugar", () => {
  it("exposes each part as a flat export and a namespace member", () => {
    expect(AlertDialog.Root).toBe(AlertDialogRoot);
    expect(AlertDialog.Trigger).toBe(AlertDialogTrigger);
    expect(AlertDialog.Content).toBe(AlertDialogContent);
    expect(AlertDialog.Header).toBe(AlertDialogHeader);
    expect(AlertDialog.Footer).toBe(AlertDialogFooter);
    expect(AlertDialog.Title).toBe(AlertDialogTitle);
    expect(AlertDialog.Description).toBe(AlertDialogDescription);
    expect(AlertDialog.Action).toBe(AlertDialogAction);
    expect(AlertDialog.Cancel).toBe(AlertDialogCancel);
    expect(AlertDialogTrigger).toBe(AlertDialogTriggerPart);
    expect(AlertDialogHeader).toBe(AlertDialogHeaderPart);
    expect(AlertDialogFooter).toBe(AlertDialogFooterPart);
    expect(AlertDialogTitle).toBe(AlertDialogTitlePart);
    expect(AlertDialogDescription).toBe(AlertDialogDescriptionPart);
    expect(AlertDialogRoot).not.toHaveProperty("Trigger");
  });

  it("bundles the portal, the overlay, and the content", async () => {
    const user = userEvent.setup();
    render(Example);
    await open(user);

    const content = alertDialog() as HTMLElement;
    expect(content).toHaveAccessibleName("Are you sure?");
    expect(content).toHaveAccessibleDescription("This cannot be undone.");
    expect(content).toHaveClass("panel");
    expect(host().contains(content)).toBe(false);
    expect(content.parentElement).toBe(document.body);
    expect(overlay()?.parentElement).toBe(document.body);
    expect(overlay()).toHaveAttribute("data-state", "open");
  });

  it("renders no close button: the dialog is left through the action or the cancel button", async () => {
    const user = userEvent.setup();
    render(Example);
    await open(user);
    expect(alertDialog()?.querySelectorAll("button")).toHaveLength(2);
    expect(document.querySelector('[data-slot="close"]')).toBeNull();
    expect(() => button("Close")).toThrow();
  });

  it("starts with focus on the cancel button", async () => {
    const user = userEvent.setup();
    render(Example);
    await open(user);
    expect(button("Keep")).toHaveFocus();
  });

  it("keeps the alert-dialog scope and slot on the action and the cancel button", async () => {
    const user = userEvent.setup();
    render(Example);
    await open(user);

    const action = button("Delete");
    expect(action).toHaveAttribute("data-scope", "alert-dialog");
    expect(action).toHaveAttribute("data-slot", "action");
    const cancel = button("Keep");
    expect(cancel).toHaveAttribute("data-scope", "alert-dialog");
    expect(cancel).toHaveAttribute("data-slot", "cancel");
  });

  it("writes no look attribute when variant and size are omitted", async () => {
    const user = userEvent.setup();
    render(Example);
    await open(user);

    for (const name of ["Delete", "Keep"]) {
      const node = button(name);
      expect(node).not.toHaveAttribute("data-variant");
      expect(node).not.toHaveAttribute("data-size");
    }
  });

  it("accepts variant and size on the action and on the cancel button", async () => {
    const user = userEvent.setup();
    render(Example, {
      actionProps: { variant: "destructive", size: "lg" },
      cancelProps: { variant: "ghost", size: "sm" },
    });
    await open(user);

    const action = button("Delete");
    expect(action).toHaveAttribute("data-variant", "destructive");
    expect(action).toHaveAttribute("data-size", "lg");
    expect(action).toHaveAttribute("data-slot", "action");
    const cancel = button("Keep");
    expect(cancel).toHaveAttribute("data-variant", "ghost");
    expect(cancel).toHaveAttribute("data-size", "sm");
    expect(cancel).toHaveAttribute("data-slot", "cancel");
  });

  it("lets a data attribute passed directly win over the look props", async () => {
    const user = userEvent.setup();
    render(Example, {
      actionProps: { variant: "destructive", "data-variant": "link" },
      cancelProps: { size: "sm", "data-size": "lg" },
    });
    await open(user);
    expect(button("Delete")).toHaveAttribute("data-variant", "link");
    expect(button("Keep")).toHaveAttribute("data-size", "lg");
  });

  it("keeps the behavior of the parts: the action closes and runs onClick, the cancel button closes", async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    render(Example, { onAction });

    await open(user);
    await user.click(button("Keep"));
    expect(alertDialog()).toBeNull();
    expect(onAction).not.toHaveBeenCalled();
    expect(trigger()).toHaveFocus();

    await open(user);
    await user.click(button("Delete"));
    expect(alertDialog()).toBeNull();
    expect(onAction).toHaveBeenCalledTimes(1);
    expect(trigger()).toHaveFocus();
  });

  it("does not close on a press on the overlay", async () => {
    const user = userEvent.setup();
    render(Example);
    await open(user);
    await user.click(overlay() as Element);
    expect(alertDialog()).not.toBeNull();
  });

  it("forwards host attributes to the buttons", async () => {
    const user = userEvent.setup();
    render(Example, {
      actionProps: { "aria-describedby": "note", class: "danger" },
      cancelProps: { title: "Keep my account" },
    });
    await open(user);
    const action = button("Delete");
    expect(action).toHaveClass("danger");
    expect(action).toHaveAttribute("aria-describedby", "note");
    expect(button("Keep")).toHaveAttribute("title", "Keep my account");
  });

  it("renders the header and the footer as layout parts", async () => {
    const user = userEvent.setup();
    render(Example);
    await open(user);
    const content = alertDialog() as HTMLElement;
    const header = content.querySelector('[data-slot="header"]');
    const footer = content.querySelector('[data-slot="footer"]');
    expect(header).toContainElement(content.querySelector("h2"));
    expect(footer).toContainElement(button("Delete"));
    expect(header).toHaveAttribute("data-scope", "alert-dialog");
  });

  it("closes through useAlertDialog", async () => {
    const user = userEvent.setup();
    const Confirm = defineComponent({
      setup() {
        const getAlertDialog = useAlertDialog();
        return () =>
          h(
            "button",
            { type: "button", onClick: () => getAlertDialog().setOpen(false) },
            "Confirm",
          );
      },
    });
    render(
      defineComponent({
        setup() {
          return () =>
            h(AlertDialog, null, () => [
              h(AlertDialog.Trigger, null, () => "Delete account"),
              h(AlertDialog.Content, { "aria-label": "Confirm" }, () => h(Confirm)),
            ]);
        },
      }),
    );
    await open(user);
    await user.click(button("Confirm"));
    expect(alertDialog()).toBeNull();
  });

  it("forwards attributes to the overlay through overlayProps", async () => {
    const user = userEvent.setup();
    render(
      defineComponent({
        setup() {
          return () =>
            h(AlertDialog, null, () => [
              h(AlertDialogTrigger, null, () => "Delete account"),
              h(AlertDialogContent, {
                "aria-label": "Overlay",
                overlayProps: { class: "backdrop" },
              }),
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
            h(AlertDialog, null, () => [
              h(AlertDialogTrigger, null, () => "Delete account"),
              h(AlertDialogContent, { forceMount: true, as: "section", "aria-label": "Mounted" }),
            ]);
        },
      }),
    );
    await nextTick();
    const content = alertDialog();
    expect(content?.tagName).toBe("SECTION");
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
            h(AlertDialog, { "onUpdate:open": onUpdate }, () => [
              h(AlertDialogTrigger, null, () => "Delete account"),
              h(AlertDialogContent, { "aria-label": "Confirm" }),
            ]);
        },
      }),
    );
    await open(user);
    await user.keyboard("{Escape}");
    expect(onUpdate.mock.calls).toEqual([[true], [false]]);
  });

  it("exposes look-only content, action, and cancel attrs", () => {
    expect(alertDialogContentAttrs()).toEqual({
      "data-scope": "alert-dialog",
      "data-slot": "content",
    });
    expect(alertDialogActionAttrs({ variant: "destructive" })).toEqual({
      "data-scope": "alert-dialog",
      "data-slot": "action",
      "data-variant": "destructive",
    });
    expect(alertDialogCancelAttrs({ size: "sm" })).toEqual({
      "data-scope": "alert-dialog",
      "data-slot": "cancel",
      "data-size": "sm",
    });
  });
});
