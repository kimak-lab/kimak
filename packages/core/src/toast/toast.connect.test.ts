// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { toastSpec } from "@kimak/spec";
import { expectConnectContract } from "@kimak/test-utils";
import { identityPropTypes } from "../normalize.js";
import { connectToaster } from "./toast.connect.js";
import { formatHotkeys, matchesHotkey, parseHotkey } from "./toast.hotkey.js";
import { createToaster } from "./toast.toaster.js";
import type { ToasterOptions } from "./toast.types.js";

function setup(options: ToasterOptions = {}) {
  const toaster = createToaster(options);
  return { toaster, api: () => connectToaster(toaster, identityPropTypes) };
}

describe("toast connect", () => {
  it("emits exact spec data-* and aria on every machine part", () => {
    const { toaster, api } = setup();
    const id = toaster.toast({
      title: "Deleted",
      description: "Gone",
      action: { label: "Undo", onClick: vi.fn() },
    });
    expectConnectContract(toastSpec, {
      viewport: api().getViewportProps(),
      root: api().getRootProps(id),
      title: api().getTitleProps(id),
      description: api().getDescriptionProps(id),
      action: api().getActionProps(id),
      close: api().getCloseProps(id),
    });
  });

  it("makes the viewport a labelled region that announces nothing itself", () => {
    const { api } = setup({ label: "Alerts", placement: "top-end", dir: "rtl" });
    const props = api().getViewportProps();
    expect(props).toMatchObject({
      role: "region",
      "aria-label": "Alerts",
      "aria-live": "off",
      tabIndex: -1,
      "data-placement": "top-end",
      dir: "rtl",
    });
  });

  it("labels the region Notifications by default", () => {
    const { api } = setup();
    expect(api().getViewportProps()["aria-label"]).toBe("Notifications");
  });

  it("lists the shortcuts of the region in aria-keyshortcuts", () => {
    expect(setup().api().getViewportProps()["aria-keyshortcuts"]).toBe("F8");
    expect(
      setup({ hotkey: ["F8", "alt+t"] })
        .api()
        .getViewportProps()["aria-keyshortcuts"],
    ).toBe("F8 Alt+T");
    expect(setup({ hotkey: [] }).api().getViewportProps()["aria-keyshortcuts"]).toBeUndefined();
  });

  it.each(["default", "success", "warning", "info", "loading"] as const)(
    "makes a %s toast a polite status",
    (type) => {
      const { toaster, api } = setup();
      const id = toaster.toast({ title: "a", type });
      expect(api().getRootProps(id)).toMatchObject({
        role: "status",
        "aria-live": "polite",
        "aria-atomic": true,
      });
    },
  );

  it("makes an error toast an assertive alert", () => {
    const { toaster, api } = setup();
    const id = toaster.error("Failed");
    expect(api().getRootProps(id)).toMatchObject({
      role: "alert",
      "aria-live": "assertive",
      "aria-atomic": true,
    });
  });

  it("does not label or describe a toast by its title and description", () => {
    const { toaster, api } = setup();
    const id = toaster.toast({ title: "a", description: "b" });
    const props = api().getRootProps(id);
    expect(props).not.toHaveProperty("aria-labelledby");
    expect(props).not.toHaveProperty("aria-describedby");
    expect(api().getTitleProps(id)).not.toHaveProperty("id");
  });

  it("emits the state, type, placement, and dismissible data attributes", () => {
    const { toaster, api } = setup({ placement: "top" });
    const id = toaster.warning("Careful");
    expect(api().getRootProps(id)).toMatchObject({
      "data-state": "open",
      "data-type": "warning",
      "data-placement": "top",
      "data-dismissible": "",
      tabIndex: -1,
    });
    toaster.update(id, { dismissible: false });
    expect(api().getRootProps(id)["data-dismissible"]).toBeUndefined();
    toaster.dismiss(id);
    expect(api().getRootProps(id)["data-state"]).toBe("closed");
  });

  it("draws a toast that is gone as a closed default one instead of throwing", () => {
    const { api } = setup();
    expect(api().getRootProps("nope")).toMatchObject({
      role: "status",
      "data-state": "closed",
      "data-type": "default",
    });
  });

  it("labels the close button Close, or the label it is given", () => {
    const { toaster, api } = setup();
    const id = toaster.toast("a");
    expect(api().getCloseProps(id)).toMatchObject({ type: "button", "aria-label": "Close" });
    expect(api().getCloseProps(id, { label: "Tutup" })["aria-label"]).toBe("Tutup");
  });

  it("names the close button with the closeLabel option", () => {
    const { toaster, api } = setup({ closeLabel: "Tutup" });
    const id = toaster.toast("a");
    expect(api().getCloseProps(id)["aria-label"]).toBe("Tutup");
    // A label given for one call still wins.
    expect(api().getCloseProps(id, { label: "Sembunyikan" })["aria-label"]).toBe("Sembunyikan");
  });

  it("emits no dir unless the option is set", () => {
    const { toaster, api } = setup();
    const id = toaster.toast("a");
    expect(api().getViewportProps()).not.toHaveProperty("dir");
    expect(api().getRootProps(id)).not.toHaveProperty("dir");
    // `undefined` is the same as not giving it.
    const unset = setup({ dir: undefined });
    const unsetId = unset.toaster.toast("a");
    expect(unset.api().getViewportProps()).not.toHaveProperty("dir");
    expect(unset.api().getRootProps(unsetId)).not.toHaveProperty("dir");
  });

  it("emits the dir option on the viewport and the toasts", () => {
    for (const dir of ["rtl", "ltr"] as const) {
      const { toaster, api } = setup({ dir });
      const id = toaster.toast("a");
      expect(api().getViewportProps().dir).toBe(dir);
      expect(api().getRootProps(id).dir).toBe(dir);
    }
  });

  it("lists the visible toasts in render order and the placement", () => {
    const bottom = setup({ max: 2 });
    for (const id of ["a", "b", "c"]) bottom.toaster.toast({ id, title: id });
    expect(bottom.api().toasts.map((toast) => toast.id)).toEqual(["a", "b"]);
    expect(bottom.api().placement).toBe("bottom-end");

    const top = setup({ placement: "top-start" });
    for (const id of ["a", "b"]) top.toaster.toast({ id, title: id });
    expect(top.api().toasts.map((toast) => toast.id)).toEqual(["b", "a"]);
  });

  it("registers a stable ref for the viewport and for each toast", () => {
    const { toaster, api } = setup();
    const id = toaster.toast("a");
    expect(api().getViewportProps().ref).toBe(api().getViewportProps().ref);
    expect(api().getRootProps(id).ref).toBe(api().getRootProps(id).ref);
    const node = document.createElement("div");
    (api().getRootProps(id).ref as (node: HTMLElement | null) => void)(node);
    expect(toaster.service.refs[`toast:${id}`]).toBe(node);
  });

  it("keeps the identity of the handlers per toast id across calls", () => {
    const { toaster, api } = setup();
    const a = toaster.toast("a");
    const b = toaster.toast("b");
    expect(api().getCloseProps(a).onClick).toBe(api().getCloseProps(a).onClick);
    expect(api().getActionProps(a).onClick).toBe(api().getActionProps(a).onClick);
    expect(api().getCloseProps(a).onClick).not.toBe(api().getCloseProps(b).onClick);
    toaster.update(a, { title: "a2" });
    const first = api().getCloseProps(a).onClick;
    toaster.update(a, { title: "a3" });
    expect(api().getCloseProps(a).onClick).toBe(first);
  });

  it("dismisses the toast when the close button is pressed", () => {
    const onDismiss = vi.fn();
    const { toaster, api } = setup();
    const id = toaster.toast({ title: "a", onDismiss });
    (api().getCloseProps(id).onClick as () => void)();
    expect(toaster.getToast(id)?.state).toBe("closed");
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("runs the action callback and dismisses the toast", () => {
    const onClick = vi.fn();
    const onDismiss = vi.fn();
    const { toaster, api } = setup();
    const id = toaster.toast({ title: "a", action: { label: "Undo", onClick }, onDismiss });
    (api().getActionProps(id).onClick as () => void)();
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(toaster.getToast(id)?.state).toBe("closed");
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("runs the action that is current when it is pressed, not the one it was rendered with", () => {
    const first = vi.fn();
    const second = vi.fn();
    const { toaster, api } = setup();
    const id = toaster.toast({ title: "a", action: { label: "Undo", onClick: first } });
    const onClick = api().getActionProps(id).onClick as () => void;
    toaster.update(id, { action: { label: "Retry", onClick: second } });
    onClick();
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
  });

  it("dismisses the toast even when the action callback throws", () => {
    const { toaster, api } = setup();
    const id = toaster.toast({
      title: "a",
      action: {
        label: "Undo",
        onClick: () => {
          throw new Error("boom");
        },
      },
    });
    expect(() => (api().getActionProps(id).onClick as () => void)()).toThrow("boom");
    expect(toaster.getToast(id)?.state).toBe("closed");
  });

  it("forgets the handlers of toasts that are gone", () => {
    const { toaster, api } = setup({ max: 100 });
    const ids = Array.from({ length: 5 }, (_, index) => toaster.toast(`t${index}`));
    for (const id of ids) api().getCloseProps(id);
    const first = api().getCloseProps(ids[0] ?? "").onClick;
    toaster.remove(ids[0] ?? "");
    api();
    toaster.toast({ id: ids[0] ?? "", title: "again" });
    expect(api().getCloseProps(ids[0] ?? "").onClick).not.toBe(first);
  });
});

describe("toast hotkeys", () => {
  const event = (init: Partial<KeyboardEventInit>) => ({
    key: "",
    code: "",
    ctrlKey: false,
    altKey: false,
    shiftKey: false,
    metaKey: false,
    ...init,
  });

  it("parses modifiers and a key", () => {
    expect(parseHotkey("Control+Shift+M")).toEqual({
      key: "M",
      control: true,
      shift: true,
      alt: false,
      meta: false,
    });
    expect(parseHotkey("cmd+k")).toMatchObject({ key: "k", meta: true });
    expect(parseHotkey("Control++")).toMatchObject({ key: "+", control: true });
  });

  it("rejects an unknown modifier and an empty entry", () => {
    expect(parseHotkey("Hyper+T")).toBeNull();
    expect(parseHotkey("")).toBeNull();
  });

  it("matches the key and requires the exact modifiers", () => {
    const f8 = parseHotkey("F8");
    expect(f8 && matchesHotkey(f8, event({ key: "F8" }))).toBe(true);
    expect(f8 && matchesHotkey(f8, event({ key: "F8", shiftKey: true }))).toBe(false);
    const alt = parseHotkey("Alt+T");
    expect(alt && matchesHotkey(alt, event({ key: "t", altKey: true }))).toBe(true);
    expect(alt && matchesHotkey(alt, event({ key: "t" }))).toBe(false);
  });

  it("matches a letter by its code when the modifier changes the character", () => {
    const alt = parseHotkey("Alt+T");
    expect(alt && matchesHotkey(alt, event({ key: "†", code: "KeyT", altKey: true }))).toBe(true);
  });

  it("formats shortcuts for aria-keyshortcuts and leaves out malformed ones", () => {
    expect(formatHotkeys(["ctrl+shift+m", "F8", "Hyper+T"])).toBe("Control+Shift+M F8");
    expect(formatHotkeys([])).toBeUndefined();
  });
});
