// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { resetDismissStack, trackDismissableLayer, type DismissReason } from "./dismiss.js";

function element(tag = "div"): HTMLElement {
  const node = document.createElement(tag);
  document.body.append(node);
  return node;
}

function pointerDown(target: Element): void {
  // jsdom has no PointerEvent constructor; the listener only reads the target.
  target.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true, composed: true }));
}

function focusIn(target: Element): void {
  target.dispatchEvent(new FocusEvent("focusin", { bubbles: true, composed: true }));
}

function escape(target: Element = document.body, init: KeyboardEventInit = {}): KeyboardEvent {
  const event = new KeyboardEvent("keydown", {
    key: "Escape",
    bubbles: true,
    cancelable: true,
    ...init,
  });
  target.dispatchEvent(event);
  return event;
}

function layer(options: {
  elements: Element[];
  modal?: boolean;
  closeOnEscape?: boolean | (() => boolean);
  closeOnInteractOutside?: boolean | (() => boolean);
}) {
  const onDismiss = vi.fn<(reason: DismissReason, event: Event) => void>();
  const stop = trackDismissableLayer(document, {
    getElements: () => options.elements,
    onDismiss,
    modal: options.modal,
    closeOnEscape: options.closeOnEscape,
    closeOnInteractOutside: options.closeOnInteractOutside,
  });
  return { onDismiss, stop };
}

afterEach(() => {
  resetDismissStack();
  document.body.innerHTML = "";
});

describe("trackDismissableLayer: outside interactions", () => {
  it("dismisses on a pointer down outside, not inside", () => {
    const content = element();
    const outside = element();
    const { onDismiss } = layer({ elements: [content] });

    pointerDown(content);
    expect(onDismiss).not.toHaveBeenCalled();

    pointerDown(outside);
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(onDismiss.mock.calls[0]?.[0]).toBe("pointer-outside");
  });

  it("dismisses on focus moving outside", () => {
    const content = element();
    const outside = element("button");
    const { onDismiss } = layer({ elements: [content] });

    focusIn(outside);
    expect(onDismiss).toHaveBeenCalledWith("focus-outside", expect.any(FocusEvent));
  });

  it("treats every element from getElements as inside, read on each event", () => {
    const content = element();
    const trigger = element("button");
    const elements: Element[] = [content];
    const { onDismiss } = layer({ elements });

    elements.push(trigger);
    pointerDown(trigger);
    expect(onDismiss).not.toHaveBeenCalled();
  });

  it("sees targets inside a shadow root of the layer", () => {
    const content = element();
    const host = document.createElement("div");
    content.append(host);
    const inner = document.createElement("span");
    host.attachShadow({ mode: "open" }).append(inner);
    const { onDismiss } = layer({ elements: [content] });

    pointerDown(inner);
    expect(onDismiss).not.toHaveBeenCalled();
  });

  it("closes both nested layers on one pointer down outside", () => {
    const outerContent = element();
    const innerContent = element();
    const outside = element();
    const order: string[] = [];
    const outer = layer({ elements: [outerContent] });
    const inner = layer({ elements: [innerContent] });
    outer.onDismiss.mockImplementation(() => order.push("outer"));
    inner.onDismiss.mockImplementation(() => order.push("inner"));

    pointerDown(outside);
    expect(order).toEqual(["inner", "outer"]);
  });

  it("closes only the inner layer on a pointer down inside the outer one", () => {
    const outerContent = element();
    const innerContent = element();
    const outer = layer({ elements: [outerContent] });
    const inner = layer({ elements: [innerContent] });

    pointerDown(outerContent);
    expect(inner.onDismiss).toHaveBeenCalledTimes(1);
    expect(outer.onDismiss).not.toHaveBeenCalled();
  });

  it("closes nothing on a pointer down inside the top layer", () => {
    const outerContent = element();
    const innerContent = element();
    const outer = layer({ elements: [outerContent] });
    const inner = layer({ elements: [innerContent] });

    pointerDown(innerContent);
    expect(inner.onDismiss).not.toHaveBeenCalled();
    expect(outer.onDismiss).not.toHaveBeenCalled();
  });

  it("shields the layers below a modal layer", () => {
    const below = layer({ elements: [element()] });
    const modal = layer({ elements: [element()], modal: true });
    const outside = element();

    pointerDown(outside);
    expect(modal.onDismiss).toHaveBeenCalledTimes(1);
    expect(below.onDismiss).not.toHaveBeenCalled();

    focusIn(outside);
    expect(below.onDismiss).not.toHaveBeenCalled();
  });

  it("stops at a layer that refuses outside dismissal", () => {
    const below = layer({ elements: [element()] });
    const refusing = layer({ elements: [element()], closeOnInteractOutside: false });
    const top = layer({ elements: [element()] });

    pointerDown(element());
    expect(top.onDismiss).toHaveBeenCalledTimes(1);
    expect(refusing.onDismiss).not.toHaveBeenCalled();
    expect(below.onDismiss).not.toHaveBeenCalled();
  });

  it("reads closeOnInteractOutside on every event", () => {
    let allowed = false;
    const { onDismiss } = layer({
      elements: [element()],
      closeOnInteractOutside: () => allowed,
    });
    const outside = element();

    pointerDown(outside);
    expect(onDismiss).not.toHaveBeenCalled();
    allowed = true;
    pointerDown(outside);
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("skips layers that onDismiss removed during the walk", () => {
    const outer = layer({ elements: [element()] });
    const inner = layer({ elements: [element()] });
    inner.onDismiss.mockImplementation(() => {
      inner.stop();
      outer.stop();
    });

    pointerDown(element());
    expect(inner.onDismiss).toHaveBeenCalledTimes(1);
    expect(outer.onDismiss).not.toHaveBeenCalled();
  });
});

describe("trackDismissableLayer: Escape", () => {
  it("dismisses only the top layer and prevents the default", () => {
    const outer = layer({ elements: [element()] });
    const inner = layer({ elements: [element()] });

    const event = escape();
    expect(inner.onDismiss).toHaveBeenCalledWith("escape", event);
    expect(outer.onDismiss).not.toHaveBeenCalled();
    expect(event.defaultPrevented).toBe(true);
  });

  it("does nothing when the top layer refuses Escape, and asks no lower layer", () => {
    const outer = layer({ elements: [element()] });
    const inner = layer({ elements: [element()], closeOnEscape: () => false });

    const event = escape();
    expect(inner.onDismiss).not.toHaveBeenCalled();
    expect(outer.onDismiss).not.toHaveBeenCalled();
    expect(event.defaultPrevented).toBe(false);
  });

  it("reaches the next layer once the top one is removed", () => {
    const outer = layer({ elements: [element()] });
    const inner = layer({ elements: [element()] });
    inner.stop();

    escape();
    expect(outer.onDismiss).toHaveBeenCalledTimes(1);
  });

  it("ignores an Escape that is already handled or composing", () => {
    const { onDismiss } = layer({ elements: [element()] });
    const target = element("input");
    target.addEventListener("keydown", (event) => event.preventDefault());
    escape(target);
    escape(document.body, { isComposing: true });
    expect(onDismiss).not.toHaveBeenCalled();
  });

  it("ignores other keys", () => {
    const { onDismiss } = layer({ elements: [element()] });
    document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    expect(onDismiss).not.toHaveBeenCalled();
  });
});

describe("trackDismissableLayer: listeners", () => {
  it("shares one set of document listeners and removes it with the last layer", () => {
    const add = vi.spyOn(document, "addEventListener");
    const remove = vi.spyOn(document, "removeEventListener");

    const first = layer({ elements: [element()] });
    const second = layer({ elements: [element()] });
    expect(add).toHaveBeenCalledTimes(3);

    first.stop();
    expect(remove).not.toHaveBeenCalled();
    second.stop();
    expect(remove).toHaveBeenCalledTimes(3);

    second.stop();
    expect(remove).toHaveBeenCalledTimes(3);

    pointerDown(element());
    expect(first.onDismiss).not.toHaveBeenCalled();
    expect(second.onDismiss).not.toHaveBeenCalled();

    add.mockRestore();
    remove.mockRestore();
  });

  it("resetDismissStack drops every layer and the listeners", () => {
    const remove = vi.spyOn(document, "removeEventListener");
    const { onDismiss } = layer({ elements: [element()] });

    resetDismissStack();
    expect(remove).toHaveBeenCalledTimes(3);
    escape();
    pointerDown(element());
    expect(onDismiss).not.toHaveBeenCalled();

    remove.mockRestore();
  });

  it("keeps a separate stack per document", () => {
    const otherDoc = document.implementation.createHTMLDocument("other");
    const outside = otherDoc.createElement("div");
    otherDoc.body.append(outside);
    const here = layer({ elements: [element()] });
    const thereDismiss = vi.fn();
    const stopThere = trackDismissableLayer(otherDoc, {
      getElements: () => [],
      onDismiss: thereDismiss,
    });

    pointerDown(outside);
    expect(thereDismiss).toHaveBeenCalledTimes(1);
    expect(here.onDismiss).not.toHaveBeenCalled();
    stopThere();
  });
});
