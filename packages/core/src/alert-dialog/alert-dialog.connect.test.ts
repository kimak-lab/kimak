// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { alertDialogSpec } from "@kimak/spec";
import { expectConnectContract } from "@kimak/test-utils";
import { identityPropTypes } from "../normalize.js";
import { connectAlertDialog, getAlertDialogIds } from "./alert-dialog.connect.js";
import { createAlertDialogMachine } from "./alert-dialog.machine.js";
import type { AlertDialogProps } from "./alert-dialog.types.js";
import { alertDialogVariant } from "./alert-dialog.variant.js";

function api(props: AlertDialogProps = { id: "alert" }) {
  const service = createAlertDialogMachine(props);
  return {
    service,
    current: () => connectAlertDialog(service, identityPropTypes),
  };
}

describe("alert dialog connect", () => {
  it("emits exact spec data-* and aria on every machine part", () => {
    const { service, current } = api({ id: "alert", defaultOpen: true });
    service.send({ type: "PART_RENDERED", part: "content", rendered: true });
    service.send({ type: "PART_RENDERED", part: "title", rendered: true });
    service.send({ type: "PART_RENDERED", part: "description", rendered: true });
    expectConnectContract(alertDialogSpec, {
      trigger: current().getTriggerProps(),
      overlay: current().getOverlayProps(),
      content: current().getContentProps(),
      header: current().getHeaderProps(),
      title: current().getTitleProps(),
      description: current().getDescriptionProps(),
      footer: current().getFooterProps(),
      action: current().getActionProps(),
      cancel: current().getCancelProps(),
    });
  });

  it("emits every part under the alert-dialog scope", () => {
    const { current } = api();
    const parts = current();
    const emitted = [
      parts.getTriggerProps(),
      parts.getOverlayProps(),
      parts.getContentProps(),
      parts.getHeaderProps(),
      parts.getTitleProps(),
      parts.getDescriptionProps(),
      parts.getFooterProps(),
      parts.getActionProps(),
      parts.getCancelProps(),
    ];
    expect(emitted.map((props) => props["data-scope"])).toEqual(Array(9).fill("alert-dialog"));
    expect(emitted.map((props) => props["data-slot"])).toEqual([
      "trigger",
      "overlay",
      "content",
      "header",
      "title",
      "description",
      "footer",
      "action",
      "cancel",
    ]);
  });

  it("gives the content the alertdialog role and always aria-modal", () => {
    const content = api().current().getContentProps();
    expect(content.role).toBe("alertdialog");
    expect(content["aria-modal"]).toBe(true);
    expect(content.tabIndex).toBe(-1);
    // The overlay renders only while `modal` is true, so an alert dialog keeps its backdrop.
    expect(api().current().modal).toBe(true);
  });

  it("has no modal prop: the type refuses it and the variant defaults it to true", () => {
    // @ts-expect-error An alert dialog is always modal, so `modal` is not one of its props.
    createAlertDialogMachine({ id: "alert", modal: false });
    expect(alertDialogVariant.defaults).toEqual({ modal: true, closeOnInteractOutside: false });
  });

  it("has no close part: the dialog's close is the cancel button", () => {
    const parts = api().current();
    expect(parts).not.toHaveProperty("getCloseProps");
    expect(Object.keys(alertDialogVariant.anatomy)).toContain("close");
    expect(alertDialogVariant.anatomy.close.attrs()).toEqual({
      "data-scope": "alert-dialog",
      "data-slot": "cancel",
    });
  });

  it("closes through the cancel button and through the action button", () => {
    const onOpenChange = vi.fn();
    const { current } = api({ id: "alert", defaultOpen: true, onOpenChange });
    (current().getCancelProps().onClick as () => void)();
    expect(current().open).toBe(false);
    expect(onOpenChange).toHaveBeenLastCalledWith(false);

    current().setOpen(true);
    expect(current().open).toBe(true);
    (current().getActionProps().onClick as () => void)();
    expect(current().open).toBe(false);
    expect(onOpenChange.mock.calls).toEqual([[false], [true], [false]]);
  });

  it("only requests the close while controlled, from the action and the cancel button", () => {
    const onOpenChange = vi.fn();
    const { current } = api({ id: "alert", open: true, onOpenChange });
    (current().getActionProps().onClick as () => void)();
    (current().getCancelProps().onClick as () => void)();
    expect(onOpenChange).toHaveBeenCalledTimes(2);
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(current().open).toBe(true);
  });

  it("makes both buttons plain buttons and registers the cancel button as a ref", () => {
    const { service, current } = api();
    expect(current().getCancelProps().type).toBe("button");
    expect(current().getActionProps().type).toBe("button");
    expect(current().getActionProps()).not.toHaveProperty("ref");

    const cancel = document.createElement("button");
    (current().getCancelProps().ref as (node: HTMLElement | null) => void)(cancel);
    expect(service.refs.cancel).toBe(cancel);
    expect(current().getCancelProps().ref).toBe(current().getCancelProps().ref);
  });

  it("wires the trigger and the content like the dialog", () => {
    const { service, current } = api({ id: "alert" });
    expect(current().getTriggerProps()["aria-haspopup"]).toBe("dialog");
    expect(current().getTriggerProps()["aria-controls"]).toBeUndefined();
    service.send({ type: "PART_RENDERED", part: "content", rendered: true });
    service.send({ type: "PART_RENDERED", part: "title", rendered: true });
    expect(current().getTriggerProps()["aria-controls"]).toBe("alert:content");
    expect(current().getContentProps()["aria-labelledby"]).toBe("alert:title");
    expect(current().getContentProps()["aria-describedby"]).toBeUndefined();
  });

  it("ids every part as <id>:<part>, with no root, and lets ids override", () => {
    expect(getAlertDialogIds({ id: "delete" })).toEqual({
      trigger: "delete:trigger",
      overlay: "delete:overlay",
      content: "delete:content",
      header: "delete:header",
      title: "delete:title",
      description: "delete:description",
      footer: "delete:footer",
      action: "delete:action",
      cancel: "delete:cancel",
    });
    expect(getAlertDialogIds({}).content).toBe("alert-dialog:content");
    expect(getAlertDialogIds({ id: "delete", ids: { cancel: "keep" } }).cancel).toBe("keep");

    const { current } = api({ id: "delete", ids: { action: "confirm", content: "panel" } });
    expect(current().getActionProps().id).toBe("confirm");
    expect(current().getCancelProps().id).toBe("delete:cancel");
    expect(current().getContentProps().id).toBe("panel");
  });

  it("emits the kernel prop dialect adapters must remap", () => {
    const { current } = api();
    expect(current().getCancelProps()).toHaveProperty("onClick");
    expect(current().getCancelProps()).toHaveProperty("ref");
    expect(current().getActionProps()).toHaveProperty("onClick");
  });
});
