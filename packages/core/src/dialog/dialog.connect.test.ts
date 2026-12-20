// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { dialogSpec } from "@kimak/spec";
import { expectConnectContract } from "@kimak/test-utils";
import { identityPropTypes } from "../normalize.js";
import { connectDialog, getDialogIds } from "./dialog.connect.js";
import { createDialogMachine } from "./dialog.machine.js";
import type { DialogProps } from "./dialog.types.js";

function api(props: DialogProps = { id: "dlg" }) {
  const service = createDialogMachine(props);
  return {
    service,
    current: () => connectDialog(service, identityPropTypes),
  };
}

describe("dialog connect", () => {
  it("emits exact spec data-* and aria on every machine part", () => {
    const { service, current } = api({ id: "dlg", defaultOpen: true });
    service.send({ type: "PART_RENDERED", part: "content", rendered: true });
    service.send({ type: "PART_RENDERED", part: "title", rendered: true });
    service.send({ type: "PART_RENDERED", part: "description", rendered: true });
    expectConnectContract(dialogSpec, {
      trigger: current().getTriggerProps(),
      overlay: current().getOverlayProps(),
      content: current().getContentProps(),
      header: current().getHeaderProps(),
      title: current().getTitleProps(),
      description: current().getDescriptionProps(),
      footer: current().getFooterProps(),
      close: current().getCloseProps(),
    });
  });

  it("starts closed and wires trigger aria to the content once it is rendered", () => {
    const { service, current } = api();
    expect(current().open).toBe(false);
    const closed = current().getTriggerProps();
    expect(closed["aria-haspopup"]).toBe("dialog");
    expect(closed["aria-expanded"]).toBe(false);
    expect(closed["aria-controls"]).toBeUndefined();
    expect(closed["data-state"]).toBe("closed");

    (closed.onClick as () => void)();
    expect(current().open).toBe(true);
    expect(current().getTriggerProps()["aria-expanded"]).toBe(true);
    expect(current().getTriggerProps()["aria-controls"]).toBeUndefined();
    expect(current().getContentProps()["data-state"]).toBe("open");
    expect(current().getOverlayProps()["data-state"]).toBe("open");

    service.send({ type: "PART_RENDERED", part: "content", rendered: true });
    expect(current().getTriggerProps()["aria-controls"]).toBe("dlg:content");
  });

  it("toggles uncontrolled state and reports onOpenChange", () => {
    const onOpenChange = vi.fn();
    const { current } = api({ id: "dlg", onOpenChange });
    current().setOpen(true);
    current().setOpen(true);
    expect(onOpenChange).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    (current().getCloseProps().onClick as () => void)();
    expect(current().open).toBe(false);
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it("starts open with defaultOpen", () => {
    const { current } = api({ id: "dlg", defaultOpen: true });
    expect(current().open).toBe(true);
    expect(current().getContentProps()["data-state"]).toBe("open");
  });

  it("follows the controlled open prop and only requests changes", () => {
    const onOpenChange = vi.fn();
    const { service, current } = api({ id: "dlg", open: false, onOpenChange });
    current().setOpen(true);
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(current().open).toBe(false);
    service.setProps({ id: "dlg", open: true, onOpenChange });
    expect(current().open).toBe(true);
  });

  it("gives the content the dialog role and aria-modal only while modal", () => {
    const modal = api({ id: "dlg" }).current().getContentProps();
    expect(modal.role).toBe("dialog");
    expect(modal["aria-modal"]).toBe(true);
    expect(modal.tabIndex).toBe(-1);

    const nonModal = api({ id: "dlg", modal: false }).current().getContentProps();
    expect(nonModal.role).toBe("dialog");
    expect(nonModal["aria-modal"]).toBeUndefined();
  });

  it("reports modal from the prop, so the overlay can render only for a modal dialog", () => {
    expect(api({ id: "dlg" }).current().modal).toBe(true);
    expect(api({ id: "dlg", modal: true }).current().modal).toBe(true);

    const nonModal = api({ id: "dlg", modal: false });
    expect(nonModal.current().modal).toBe(false);
    // Read live: a later prop change moves it without a new service.
    nonModal.service.setProps({ id: "dlg", modal: true });
    expect(nonModal.current().modal).toBe(true);
  });

  it("labels the content only by parts that are rendered", () => {
    const { service, current } = api({ id: "dlg", defaultOpen: true });
    expect(current().getContentProps()["aria-labelledby"]).toBeUndefined();
    expect(current().getContentProps()["aria-describedby"]).toBeUndefined();

    service.send({ type: "PART_RENDERED", part: "title", rendered: true });
    expect(current().getContentProps()["aria-labelledby"]).toBe("dlg:title");
    expect(current().getContentProps()["aria-describedby"]).toBeUndefined();

    service.send({ type: "PART_RENDERED", part: "description", rendered: true });
    expect(current().getContentProps()["aria-describedby"]).toBe("dlg:description");

    service.send({ type: "PART_RENDERED", part: "title", rendered: false });
    expect(current().getContentProps()["aria-labelledby"]).toBeUndefined();
  });

  it("reports title, description, and content through their refs", async () => {
    const { current } = api();
    const content = document.createElement("div");
    const title = document.createElement("h2");
    const description = document.createElement("p");
    const props = current();
    (props.getContentProps().ref as (node: HTMLElement | null) => void)(content);
    (props.getTitleProps().ref as (node: HTMLElement | null) => void)(title);
    (props.getDescriptionProps().ref as (node: HTMLElement | null) => void)(description);
    expect(current().getContentProps()["aria-labelledby"]).toBe("dlg:title");
    expect(current().getContentProps()["aria-describedby"]).toBe("dlg:description");
    expect(current().getTriggerProps()["aria-controls"]).toBe("dlg:content");

    (props.getTitleProps().ref as (node: HTMLElement | null) => void)(null);
    await new Promise<void>((resolve) => queueMicrotask(resolve));
    expect(current().getContentProps()["aria-labelledby"]).toBeUndefined();
  });

  it("ids every part as <id>:<part>, with no root, and lets ids override", () => {
    expect(getDialogIds({ id: "settings" })).toEqual({
      trigger: "settings:trigger",
      overlay: "settings:overlay",
      content: "settings:content",
      header: "settings:header",
      title: "settings:title",
      description: "settings:description",
      footer: "settings:footer",
      close: "settings:close",
    });
    expect(getDialogIds({}).content).toBe("dialog:content");
    expect(getDialogIds({ id: "settings", ids: { title: "custom" } }).title).toBe("custom");

    const { current } = api({ id: "settings", ids: { content: "panel" } });
    expect(current().getContentProps().id).toBe("panel");
    expect(current().getCloseProps().id).toBe("settings:close");
  });

  it("emits the kernel prop dialect adapters must remap", () => {
    const { current } = api();
    const trigger = current().getTriggerProps();
    expect(trigger).toHaveProperty("onClick");
    expect(trigger).toHaveProperty("ref");
    expect(current().getContentProps()).toHaveProperty("ref");
    expect(current().getCloseProps()).toHaveProperty("onClick");
  });
});
