import { describe, expect, it, vi } from "vitest";
import { popoverSpec } from "@kimak/spec";
import { identityPropTypes } from "../normalize.js";
import { expectConnectContract } from "@kimak/test-utils";
import { connectPopover } from "./popover.connect.js";
import { createPopoverMachine } from "./popover.machine.js";
import type { PopoverProps } from "./popover.types.js";

function api(props: PopoverProps = { id: "pop" }) {
  const service = createPopoverMachine(props);
  return {
    service,
    current: () => connectPopover(service, identityPropTypes),
  };
}

const position = {
  x: 10,
  y: 20,
  side: "top" as const,
  align: "start" as const,
  availableWidth: 300,
  availableHeight: 200,
  anchorWidth: 80,
  anchorHeight: 32,
  arrowX: null,
  arrowY: null,
};

describe("popover connect", () => {
  it("emits exact spec data-* and aria on every machine part", () => {
    const { current } = api({ id: "pop", defaultOpen: true });
    expectConnectContract(popoverSpec, {
      trigger: current().getTriggerProps(),
      positioner: current().getPositionerProps(),
      content: current().getContentProps(),
      title: current().getTitleProps(),
      description: current().getDescriptionProps(),
      close: current().getCloseProps(),
    });
  });

  it("starts closed and wires trigger aria to content", () => {
    const { current } = api();
    expect(current().open).toBe(false);
    const closed = current().getTriggerProps();
    expect(closed["aria-haspopup"]).toBe("dialog");
    expect(closed["aria-expanded"]).toBe(false);
    expect(closed["aria-controls"]).toBeUndefined();
    expect(closed["data-state"]).toBe("closed");

    (closed.onClick as () => void)();
    const open = current().getTriggerProps();
    expect(current().open).toBe(true);
    expect(open["aria-expanded"]).toBe(true);
    expect(open["aria-controls"]).toBe("pop:content");
    expect(current().getContentProps()["data-state"]).toBe("open");
  });

  it("toggles uncontrolled state and reports onOpenChange", () => {
    const onOpenChange = vi.fn();
    const { current } = api({ id: "pop", onOpenChange });
    current().setOpen(true);
    current().setOpen(true);
    expect(onOpenChange).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    (current().getCloseProps().onClick as () => void)();
    expect(current().open).toBe(false);
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it("follows the controlled open prop and only requests changes", () => {
    const onOpenChange = vi.fn();
    const { service, current } = api({ id: "pop", open: false, onOpenChange });
    current().setOpen(true);
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(current().open).toBe(false);
    service.setProps({ id: "pop", open: true, onOpenChange });
    expect(current().open).toBe(true);
  });

  it("uses the measured side and position, without notifying on equal positions", () => {
    const { service, current } = api({ id: "pop", defaultOpen: true, side: "bottom" });
    expect(current().side).toBe("bottom");
    expect(current().getPositionerProps().style).toMatchObject({
      position: "fixed",
      transform: undefined,
    });

    const listener = vi.fn();
    service.subscribe(listener);
    service.send({ type: "POSITION", position });
    service.send({ type: "POSITION", position: { ...position } });
    expect(listener).toHaveBeenCalledTimes(1);

    expect(current().side).toBe("top");
    expect(current().getContentProps()["data-side"]).toBe("top");
    expect(current().getPositionerProps().style).toMatchObject({
      transform: "translate3d(10px, 20px, 0)",
      "--kimak-available-height": "200px",
    });
  });

  it("labels content only by parts that are rendered", () => {
    const { service, current } = api({ id: "pop", defaultOpen: true });
    expect(current().getContentProps()["aria-labelledby"]).toBeUndefined();
    service.send({ type: "PART_RENDERED", part: "title", rendered: true });
    expect(current().getContentProps()["aria-labelledby"]).toBe("pop:title");
    expect(current().getContentProps()["aria-describedby"]).toBeUndefined();
  });

  it("emits the kernel prop dialect adapters must remap", () => {
    const { current } = api();
    const trigger = current().getTriggerProps();
    expect(trigger).toHaveProperty("onClick");
    expect(trigger).toHaveProperty("ref");
    expect(current().getPositionerProps()).toHaveProperty("style");
  });
});
