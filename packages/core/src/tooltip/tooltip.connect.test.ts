// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { tooltipSpec } from "@kimak/spec";
import { expectConnectContract } from "@kimak/test-utils";
import { identityPropTypes } from "../normalize.js";
import { connectTooltip } from "./tooltip.connect.js";
import { createTooltipMachine } from "./tooltip.machine.js";
import type { TooltipProps } from "./tooltip.types.js";

function api(props: TooltipProps = { id: "tip" }) {
  const service = createTooltipMachine(props);
  return {
    service,
    current: () => connectTooltip(service, identityPropTypes),
  };
}

const position = {
  x: 10,
  y: 20,
  side: "bottom" as const,
  align: "start" as const,
  availableWidth: 300,
  availableHeight: 200,
  anchorWidth: 80,
  anchorHeight: 32,
  arrowX: 24,
  arrowY: null,
};

describe("tooltip connect", () => {
  it("emits exact spec data-* and aria on every machine part", () => {
    const { current, service } = api({ id: "tip", defaultOpen: true });
    service.send({ type: "PART_RENDERED", part: "content", rendered: true });
    expectConnectContract(tooltipSpec, {
      trigger: current().getTriggerProps(),
      positioner: current().getPositionerProps(),
      content: current().getContentProps(),
      arrow: current().getArrowProps(),
    });
  });

  it("starts closed and references the content only while it is open and rendered", () => {
    const { service, current } = api();
    expect(current().open).toBe(false);
    expect(current().getTriggerProps()["aria-describedby"]).toBeUndefined();
    expect(current().getTriggerProps()["data-state"]).toBe("closed");
    expect(current().getContentProps()["data-state"]).toBe("closed");

    service.send({ type: "OPEN" });
    expect(current().getTriggerProps()["data-state"]).toBe("open");
    // Open, but the content has not reported that it is in the DOM yet.
    expect(current().getTriggerProps()["aria-describedby"]).toBeUndefined();

    service.send({ type: "PART_RENDERED", part: "content", rendered: true });
    expect(current().getTriggerProps()["aria-describedby"]).toBe("tip:content");

    service.send({ type: "CLOSE" });
    // A force-mounted content stays in the DOM while closed, and is still not a description.
    expect(current().getTriggerProps()["aria-describedby"]).toBeUndefined();
  });

  it("gives the parts the ids <id>:<part> and the content a tooltip role", () => {
    const { current } = api({ id: "tip", ids: { arrow: "custom-arrow" } });
    expect(current().getTriggerProps().id).toBe("tip:trigger");
    expect(current().getPositionerProps().id).toBe("tip:positioner");
    expect(current().getContentProps().id).toBe("tip:content");
    expect(current().getContentProps().role).toBe("tooltip");
    expect(current().getContentProps()).not.toHaveProperty("tabIndex");
    expect(current().getArrowProps().id).toBe("custom-arrow");
    expect(current().getArrowProps()["aria-hidden"]).toBe(true);
  });

  it("toggles uncontrolled state and reports onOpenChange", () => {
    const onOpenChange = vi.fn();
    const { current } = api({ id: "tip", onOpenChange });
    current().setOpen(true);
    current().setOpen(true);
    expect(onOpenChange).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    current().setOpen(false);
    expect(current().open).toBe(false);
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it("follows the controlled open prop and only requests changes", () => {
    const onOpenChange = vi.fn();
    const { service, current } = api({ id: "tip", open: false, onOpenChange });
    current().setOpen(true);
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(current().open).toBe(false);
    service.setProps({ id: "tip", open: true, onOpenChange });
    expect(current().open).toBe(true);
  });

  it("starts open with defaultOpen, as an instant opening", () => {
    const { current } = api({ id: "tip", defaultOpen: true });
    expect(current().open).toBe(true);
    expect(current().getContentProps()["data-state"]).toBe("open");
    expect(current().getContentProps()["data-instant"]).toBe("");
  });

  it("uses the measured side and position, without notifying on equal positions", () => {
    const { service, current } = api({ id: "tip", defaultOpen: true, side: "top" });
    expect(current().side).toBe("top");
    expect(current().getPositionerProps().style).toMatchObject({
      position: "fixed",
      transform: undefined,
    });

    const listener = vi.fn();
    service.subscribe(listener);
    service.send({ type: "POSITION", position });
    service.send({ type: "POSITION", position: { ...position } });
    expect(listener).toHaveBeenCalledTimes(1);

    expect(current().side).toBe("bottom");
    expect(current().getContentProps()["data-side"]).toBe("bottom");
    expect(current().getArrowProps()["data-side"]).toBe("bottom");
    expect(current().getPositionerProps().style).toMatchObject({
      transform: "translate3d(10px, 20px, 0)",
      "--kimak-arrow-x": "24px",
    });
  });

  it("tells an opening that skipped the delay from one that waited", () => {
    const { service, current } = api();
    service.send({ type: "OPEN", instant: false });
    expect(current().getContentProps()["data-state"]).toBe("open");
    expect(current().getContentProps()["data-instant"]).toBeUndefined();
    expect(current().instant).toBe(false);

    // Opening again while open must not change how the content looks.
    service.send({ type: "OPEN", instant: true });
    expect(current().getContentProps()["data-instant"]).toBeUndefined();

    service.send({ type: "CLOSE" });
    expect(current().getContentProps()["data-state"]).toBe("closed");
    expect(current().getContentProps()["data-instant"]).toBeUndefined();
    service.send({ type: "OPEN", instant: true });
    expect(current().getContentProps()["data-state"]).toBe("open");
    expect(current().getContentProps()["data-instant"]).toBe("");
    expect(current().instant).toBe(true);
    expect(current().getTriggerProps()["data-state"]).toBe("open");
    expect(current().getPositionerProps()["data-state"]).toBe("open");
  });

  it("never opens while disabled", () => {
    const onOpenChange = vi.fn();
    const { service, current } = api({
      id: "tip",
      disabled: true,
      defaultOpen: true,
      onOpenChange,
    });
    expect(current().open).toBe(false);
    current().setOpen(true);
    service.send({ type: "OPEN", instant: false });
    expect(current().open).toBe(false);
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("shows a controlled open tooltip as closed while it is disabled", () => {
    const { current } = api({ id: "tip", open: true, disabled: true });
    expect(current().open).toBe(false);
    expect(current().getTriggerProps()["data-state"]).toBe("closed");
  });

  it("emits the kernel prop dialect adapters must remap", () => {
    const { current } = api();
    const trigger = current().getTriggerProps();
    for (const key of [
      "onPointerEnter",
      "onPointerLeave",
      "onPointerDown",
      "onFocus",
      "onBlur",
      "onKeyDown",
      "ref",
    ]) {
      expect(trigger).toHaveProperty(key);
    }
    expect(current().getContentProps()).toHaveProperty("onPointerEnter");
    expect(current().getContentProps()).toHaveProperty("onPointerLeave");
    expect(current().getPositionerProps()).toHaveProperty("style");
  });

  it("keeps the same handler identities across connect calls", () => {
    const { current } = api();
    expect(current().getTriggerProps().onPointerEnter).toBe(
      current().getTriggerProps().onPointerEnter,
    );
    expect(current().getTriggerProps().ref).toBe(current().getTriggerProps().ref);
  });
});
