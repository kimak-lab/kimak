// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { hoverCardSpec } from "@kimak/spec";
import { expectConnectContract } from "@kimak/test-utils";
import { identityPropTypes } from "../normalize.js";
import { connectHoverCard } from "./hover-card.connect.js";
import { createHoverCardMachine } from "./hover-card.machine.js";
import type { HoverCardProps } from "./hover-card.types.js";

function api(props: HoverCardProps = { id: "card" }) {
  const service = createHoverCardMachine(props);
  return {
    service,
    current: () => connectHoverCard(service, identityPropTypes),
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
  arrowX: 24,
  arrowY: null,
};

describe("hover card connect", () => {
  it("emits exact spec data-* and aria on every machine part", () => {
    const { current } = api({ id: "card", defaultOpen: true });
    expectConnectContract(hoverCardSpec, {
      trigger: current().getTriggerProps(),
      positioner: current().getPositionerProps(),
      content: current().getContentProps(),
      arrow: current().getArrowProps(),
    });
  });

  it("starts closed and puts no aria on the trigger, open or closed", () => {
    const { service, current } = api();
    expect(current().open).toBe(false);
    expect(current().getTriggerProps()["data-state"]).toBe("closed");
    expect(current().getContentProps()["data-state"]).toBe("closed");

    service.send({ type: "OPEN" });
    expect(current().getTriggerProps()["data-state"]).toBe("open");
    const trigger = current().getTriggerProps();
    expect(Object.keys(trigger).filter((key) => key.startsWith("aria-"))).toEqual([]);
    expect(trigger).not.toHaveProperty("role");
    expect(trigger).not.toHaveProperty("type");
  });

  it("gives the parts the ids <id>:<part> and the content no role", () => {
    const { current } = api({ id: "card", ids: { arrow: "custom-arrow" } });
    expect(current().getTriggerProps().id).toBe("card:trigger");
    expect(current().getPositionerProps().id).toBe("card:positioner");
    expect(current().getContentProps().id).toBe("card:content");
    expect(current().getContentProps()).not.toHaveProperty("role");
    expect(current().getContentProps()).not.toHaveProperty("tabIndex");
    expect(current().getArrowProps().id).toBe("custom-arrow");
    expect(current().getArrowProps()["aria-hidden"]).toBe(true);
  });

  it("toggles uncontrolled state and reports onOpenChange", () => {
    const onOpenChange = vi.fn();
    const { current } = api({ id: "card", onOpenChange });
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
    const { service, current } = api({ id: "card", open: false, onOpenChange });
    current().setOpen(true);
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(current().open).toBe(false);
    service.setProps({ id: "card", open: true, onOpenChange });
    expect(current().open).toBe(true);
  });

  it("starts open with defaultOpen", () => {
    const { current } = api({ id: "card", defaultOpen: true });
    expect(current().open).toBe(true);
    expect(current().getContentProps()["data-state"]).toBe("open");
    expect(current().getContentProps()).not.toHaveProperty("data-instant");
  });

  it("uses the measured side and position, without notifying on equal positions", () => {
    const { service, current } = api({ id: "card", defaultOpen: true });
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
    expect(current().align).toBe("start");
    expect(current().getContentProps()["data-side"]).toBe("top");
    expect(current().getArrowProps()["data-align"]).toBe("start");
    expect(current().getPositionerProps().style).toMatchObject({
      transform: "translate3d(10px, 20px, 0)",
      "--kimak-arrow-x": "24px",
    });
  });

  it("never opens while disabled", () => {
    const onOpenChange = vi.fn();
    const { service, current } = api({
      id: "card",
      disabled: true,
      defaultOpen: true,
      onOpenChange,
    });
    expect(current().open).toBe(false);
    current().setOpen(true);
    service.send({ type: "OPEN" });
    expect(current().open).toBe(false);
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("shows a controlled open card as closed while it is disabled", () => {
    const { current } = api({ id: "card", open: true, disabled: true });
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
    for (const key of ["onPointerEnter", "onPointerLeave", "onPointerDown", "ref"]) {
      expect(current().getContentProps()).toHaveProperty(key);
    }
    expect(current().getPositionerProps()).toHaveProperty("style");
  });

  it("keeps the same handler identities across connect calls", () => {
    const { current } = api();
    expect(current().getTriggerProps().onPointerEnter).toBe(
      current().getTriggerProps().onPointerEnter,
    );
    expect(current().getTriggerProps().ref).toBe(current().getTriggerProps().ref);
    expect(current().getContentProps().onPointerDown).toBe(
      current().getContentProps().onPointerDown,
    );
  });
});
