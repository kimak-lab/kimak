// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { collapsibleSpec } from "@kimak/spec";
import { expectConnectContract } from "@kimak/test-utils";
import { identityPropTypes } from "../normalize.js";
import { connectCollapsible, getCollapsibleIds } from "./collapsible.connect.js";
import {
  createCollapsibleMachine,
  getCollapsibleDataState,
  isCollapsibleOpen,
} from "./collapsible.machine.js";
import { collapsibleContentVars, type CollapsibleProps } from "./collapsible.types.js";

function api(props: CollapsibleProps = { id: "details" }) {
  const service = createCollapsibleMachine(props);
  return {
    service,
    current: () => connectCollapsible(service, identityPropTypes),
  };
}

describe("collapsible connect", () => {
  it("emits exact spec data-* and aria on every machine part", () => {
    const { current } = api({ id: "details", defaultOpen: true, disabled: true });
    expectConnectContract(collapsibleSpec, {
      root: current().getRootProps(),
      trigger: current().getTriggerProps(),
      content: current().getContentProps({ forceMount: true }),
    });
  });

  it("starts closed and wires the trigger to the content", () => {
    const { service, current } = api();
    expect(current().open).toBe(false);
    const trigger = current().getTriggerProps();
    expect(trigger.type).toBe("button");
    expect(trigger["aria-expanded"]).toBe(false);
    expect(trigger["data-state"]).toBe("closed");
    expect(current().getRootProps()["data-state"]).toBe("closed");
    expect(current().getContentProps()["data-state"]).toBe("closed");

    (trigger.onClick as () => void)();
    expect(current().open).toBe(true);
    expect(current().getTriggerProps()["aria-expanded"]).toBe(true);
    expect(current().getContentProps()["data-state"]).toBe("open");
    expect(service.getSnapshot().context.open).toBe(true);
  });

  it("starts open with defaultOpen", () => {
    const { current } = api({ id: "details", defaultOpen: true });
    expect(current().open).toBe(true);
    expect(current().getRootProps()["data-state"]).toBe("open");
  });

  it("toggles uncontrolled state and reports onOpenChange", () => {
    const onOpenChange = vi.fn();
    const { current } = api({ id: "details", onOpenChange });
    current().toggle();
    current().setOpen(true);
    expect(onOpenChange).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    current().toggle();
    expect(current().open).toBe(false);
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it("follows the controlled open prop and only requests changes", () => {
    const onOpenChange = vi.fn();
    const { service, current } = api({ id: "details", open: false, onOpenChange });
    current().toggle();
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(current().open).toBe(false);
    service.setProps({ id: "details", open: true, onOpenChange });
    expect(current().open).toBe(true);
    current().setOpen(false);
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(current().open).toBe(true);
  });

  it("does not notify when setOpen repeats the current state", () => {
    const { service, current } = api({ id: "details" });
    const listener = vi.fn();
    service.subscribe(listener);
    current().setOpen(false);
    expect(listener).not.toHaveBeenCalled();
  });

  it("ignores TOGGLE while disabled but still applies SET_OPEN", () => {
    const onOpenChange = vi.fn();
    const { service, current } = api({ id: "details", disabled: true, onOpenChange });
    (current().getTriggerProps().onClick as () => void)();
    current().toggle();
    expect(current().open).toBe(false);
    expect(onOpenChange).not.toHaveBeenCalled();

    current().setOpen(true);
    expect(current().open).toBe(true);
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(true);
    service.send({ type: "TOGGLE" });
    expect(current().open).toBe(true);
  });

  it("makes the trigger natively disabled while disabled", () => {
    const enabled = api().current();
    expect(enabled.disabled).toBe(false);
    expect(enabled.getTriggerProps().disabled).toBeUndefined();
    expect(enabled.getTriggerProps()["data-disabled"]).toBeUndefined();

    const disabled = api({ id: "details", disabled: true }).current();
    expect(disabled.disabled).toBe(true);
    expect(disabled.getTriggerProps().disabled).toBe(true);
    for (const props of [
      disabled.getRootProps(),
      disabled.getTriggerProps(),
      disabled.getContentProps(),
    ]) {
      expect(props["data-disabled"]).toBe("");
    }
  });

  it("points aria-controls at the content only while the content is rendered", async () => {
    const { current } = api({ id: "details", defaultOpen: true });
    expect(current().getTriggerProps()["aria-controls"]).toBeUndefined();

    const node = document.createElement("div");
    const ref = current().getContentProps().ref as (node: HTMLElement | null) => void;
    ref(node);
    expect(current().getTriggerProps()["aria-controls"]).toBe("details:content");

    ref(null);
    await Promise.resolve();
    expect(current().getTriggerProps()["aria-controls"]).toBeUndefined();
  });

  it("emits hidden only while closed and force-mounted", () => {
    const { current } = api({ id: "details" });
    expect(current().getContentProps().hidden).toBeUndefined();
    expect(current().getContentProps({ forceMount: false }).hidden).toBeUndefined();
    expect(current().getContentProps({ forceMount: true }).hidden).toBe(true);

    current().setOpen(true);
    expect(current().getContentProps({ forceMount: true }).hidden).toBeUndefined();
  });

  it("makes the root id the component id and derives the other ids from it", () => {
    const { current } = api({ id: "details" });
    expect(current().getRootProps().id).toBe("details");
    expect(current().getTriggerProps().id).toBe("details:trigger");
    expect(current().getContentProps().id).toBe("details:content");
    expect(getCollapsibleIds({})).toEqual({
      root: "collapsible",
      trigger: "collapsible:trigger",
      content: "collapsible:content",
    });
  });

  it("applies ids overrides to the parts", () => {
    const { current } = api({ id: "details", ids: { content: "panel" } });
    expect(current().getContentProps().id).toBe("panel");
    expect(current().getTriggerProps().id).toBe("details:trigger");
  });

  it("writes the direction on the root, ltr by default", () => {
    expect(api().current().getRootProps().dir).toBe("ltr");
    expect(api({ id: "details", dir: "rtl" }).current().getRootProps().dir).toBe("rtl");
  });

  it("leaves Enter and Space to the native button", () => {
    const trigger = api().current().getTriggerProps();
    expect(trigger).not.toHaveProperty("onKeyDown");
  });

  it("emits the kernel prop dialect adapters must remap", () => {
    const { current } = api();
    expect(current().getTriggerProps()).toHaveProperty("onClick");
    expect(current().getContentProps()).toHaveProperty("ref");
  });
});

describe("collapsible state readers", () => {
  it("reads the controlled prop before the uncontrolled state", () => {
    const context = { open: true, contentRendered: false };
    expect(isCollapsibleOpen(context, {})).toBe(true);
    expect(isCollapsibleOpen(context, { open: false })).toBe(false);
  });

  it("names the data-state of each state", () => {
    expect(getCollapsibleDataState(true)).toBe("open");
    expect(getCollapsibleDataState(false)).toBe("closed");
  });

  it("matches the spec CSS variable names", () => {
    expect(Object.values(collapsibleContentVars)).toEqual(
      Object.keys(collapsibleSpec.parts.content.cssVars),
    );
  });
});
