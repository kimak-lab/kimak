import { describe, expect, it, vi } from "vitest";
import { createToaster } from "./toast.toaster.js";
import { selectToast, selectToastIds, selectToasterToasts } from "./toast.select.js";
import { getToastDuration, reduceToaster } from "./toast.reducer.js";
import { resolveToasterOptions } from "./toast.machine.js";
import type { ToasterContext } from "./toast.types.js";

function states(toaster: ReturnType<typeof createToaster>) {
  return toaster.getSnapshot().context.toasts.map((toast) => [toast.id, toast.state]);
}

describe("createToaster: creating toasts", () => {
  it("creates a toast from a title string and returns its id", () => {
    const toaster = createToaster();
    const id = toaster.toast("Saved");
    expect(toaster.getToast(id)).toMatchObject({
      id,
      title: "Saved",
      type: "default",
      dismissible: true,
      state: "open",
    });
  });

  it("creates a toast from options", () => {
    const toaster = createToaster();
    const action = { label: "Undo", onClick: vi.fn() };
    const id = toaster.toast({
      title: "Deleted",
      description: "The file is gone",
      type: "warning",
      duration: 1000,
      dismissible: false,
      action,
      meta: { icon: "trash" },
    });
    expect(toaster.getToast(id)).toMatchObject({
      title: "Deleted",
      description: "The file is gone",
      type: "warning",
      duration: 1000,
      dismissible: false,
      action,
      meta: { icon: "trash" },
    });
  });

  it("generates ids that are unique and skip ids the consumer chose", () => {
    const toaster = createToaster();
    toaster.toast({ id: "toast-1", title: "mine" });
    const first = toaster.toast("a");
    const second = toaster.toast("b");
    expect(new Set([first, second, "toast-1"]).size).toBe(3);
  });

  it("uses the id it is given", () => {
    const toaster = createToaster();
    expect(toaster.toast({ id: "save", title: "Saved" })).toBe("save");
    expect(toaster.getToast("save")?.title).toBe("Saved");
  });

  it("updates the toast instead of adding one when the id is already shown", () => {
    const toaster = createToaster();
    toaster.toast({ id: "save", title: "Saving", description: "wait" });
    toaster.toast({ id: "save", title: "Saved" });
    const toasts = toaster.getSnapshot().context.toasts;
    expect(toasts).toHaveLength(1);
    expect(toasts[0]).toMatchObject({ title: "Saved", description: "wait" });
  });

  it("replaces a closed toast that still plays its exit when its id is used again", () => {
    const toaster = createToaster();
    toaster.toast({ id: "save", title: "Saved" });
    toaster.dismiss("save");
    toaster.toast({ id: "save", title: "Saved again" });
    expect(toaster.getSnapshot().context.toasts).toHaveLength(1);
    expect(toaster.getToast("save")).toMatchObject({ title: "Saved again", state: "open" });
  });

  it.each(["success", "error", "warning", "info", "loading"] as const)(
    "creates a %s toast with the shorthand method",
    (type) => {
      const toaster = createToaster();
      const id = toaster[type]("Title", { description: "More", duration: 2000 });
      expect(toaster.getToast(id)).toMatchObject({
        title: "Title",
        description: "More",
        type,
        duration: 2000,
      });
    },
  );

  it("does not let the shorthand options change the title or type", () => {
    const toaster = createToaster();
    const options = { title: "ignored", type: "info" } as unknown as { description: string };
    const id = toaster.success("Real", options);
    expect(toaster.getToast(id)).toMatchObject({ title: "Real", type: "success" });
  });
});

describe("createToaster: durations", () => {
  const getDuration = (
    options: Parameters<typeof createToaster>[0],
    input: Parameters<ReturnType<typeof createToaster>["toast"]>[0],
  ) => {
    const toaster = createToaster(options);
    const toast = toaster.getToast(toaster.toast(input));
    if (!toast) throw new Error("missing toast");
    return getToastDuration(toast, toaster.getSnapshot().props);
  };

  it("defaults to 5000 ms", () => {
    expect(getDuration({}, "a")).toBe(5000);
  });

  it("takes the duration of the toaster", () => {
    expect(getDuration({ duration: 8000 }, "a")).toBe(8000);
  });

  it("takes the duration of the toast over the one of the toaster", () => {
    expect(getDuration({ duration: 8000 }, { title: "a", duration: 1500 })).toBe(1500);
  });

  it("never closes a toast with an infinite duration", () => {
    expect(getDuration({}, { title: "a", duration: Infinity })).toBe(Infinity);
  });

  it("gives a loading toast an infinite duration", () => {
    expect(getDuration({}, { title: "a", type: "loading" })).toBe(Infinity);
  });

  it("lets a loading toast set its own duration", () => {
    expect(getDuration({}, { title: "a", type: "loading", duration: 3000 })).toBe(3000);
  });

  it("falls back to the default for an invalid duration of the toaster", () => {
    expect(resolveToasterOptions({ duration: Number.NaN }).duration).toBe(5000);
    expect(resolveToasterOptions({ duration: -1 }).duration).toBe(5000);
  });
});

describe("createToaster: update", () => {
  it("changes the text of an open toast", () => {
    const toaster = createToaster();
    const id = toaster.toast({ title: "Saving", description: "wait" });
    toaster.update(id, { title: "Saved", description: undefined });
    expect(toaster.getToast(id)).toMatchObject({ title: "Saved", description: undefined });
  });

  it("leaves the keys it is not given alone", () => {
    const toaster = createToaster();
    const id = toaster.toast({ title: "Saving", description: "wait", type: "info" });
    toaster.update(id, { title: "Saved" });
    expect(toaster.getToast(id)).toMatchObject({ description: "wait", type: "info" });
  });

  it("changes the type", () => {
    const toaster = createToaster();
    const id = toaster.loading("Working");
    toaster.update(id, { type: "success" });
    expect(toaster.getToast(id)?.type).toBe("success");
  });

  it("puts type and dismissible back to their defaults when they are cleared", () => {
    const toaster = createToaster();
    const id = toaster.toast({ title: "a", type: "error", dismissible: false });
    toaster.update(id, { type: undefined, dismissible: undefined });
    expect(toaster.getToast(id)).toMatchObject({ type: "default", dismissible: true });
  });

  it("restarts the lifetime when the duration changes", () => {
    const toaster = createToaster();
    const id = toaster.toast("a");
    const before = toaster.getToast(id)?.lifetime;
    toaster.update(id, { duration: 9000 });
    expect(toaster.getToast(id)?.lifetime).toBe((before ?? 0) + 1);
  });

  it("restarts the lifetime when the type changes", () => {
    const toaster = createToaster();
    const id = toaster.loading("a");
    const before = toaster.getToast(id)?.lifetime;
    toaster.update(id, { type: "success" });
    expect(toaster.getToast(id)?.lifetime).toBe((before ?? 0) + 1);
  });

  it("keeps the lifetime when only text changes or the same duration is set", () => {
    const toaster = createToaster();
    const id = toaster.toast({ title: "a", duration: 3000 });
    const before = toaster.getToast(id)?.lifetime;
    toaster.update(id, { title: "b", duration: 3000, type: "default" });
    expect(toaster.getToast(id)?.lifetime).toBe(before);
  });

  it("ignores an update of a closed toast", () => {
    const toaster = createToaster();
    const id = toaster.toast("a");
    toaster.dismiss(id);
    toaster.update(id, { title: "b", type: "error" });
    expect(toaster.getToast(id)).toMatchObject({ title: "a", state: "closed" });
  });

  it("ignores an update of an unknown toast", () => {
    const toaster = createToaster();
    const listener = vi.fn();
    toaster.subscribe(listener);
    toaster.update("nope", { title: "b" });
    expect(listener).not.toHaveBeenCalled();
  });

  it("updates a queued toast without showing it", () => {
    const toaster = createToaster({ max: 1 });
    toaster.toast("a");
    const queued = toaster.toast("b");
    toaster.update(queued, { title: "c" });
    expect(toaster.getToast(queued)).toMatchObject({ title: "c", state: "queued" });
  });
});

describe("createToaster: dismiss and remove", () => {
  it("closes an open toast and keeps it for its exit", () => {
    const toaster = createToaster();
    const id = toaster.toast("a");
    toaster.dismiss(id);
    expect(toaster.getToast(id)?.state).toBe("closed");
  });

  it("dismisses every toast without an id", () => {
    const toaster = createToaster();
    toaster.toast("a");
    toaster.toast("b");
    toaster.dismiss();
    expect(states(toaster).map(([, state]) => state)).toEqual(["closed", "closed"]);
  });

  it("drops the queued toasts when it dismisses all", () => {
    const toaster = createToaster({ max: 1 });
    toaster.toast("a");
    toaster.toast("b");
    toaster.dismiss();
    expect(states(toaster).map(([, state]) => state)).toEqual(["closed"]);
  });

  it("drops a queued toast that is dismissed, because it was never shown", () => {
    const toaster = createToaster({ max: 1 });
    toaster.toast("a");
    const queued = toaster.toast("b");
    toaster.dismiss(queued);
    expect(toaster.getToast(queued)).toBeUndefined();
  });

  it("does nothing when it dismisses an unknown or closed toast", () => {
    const toaster = createToaster();
    const id = toaster.toast("a");
    toaster.dismiss(id);
    const listener = vi.fn();
    toaster.subscribe(listener);
    toaster.dismiss(id);
    toaster.dismiss("nope");
    expect(listener).not.toHaveBeenCalled();
  });

  it("removes a toast at once", () => {
    const toaster = createToaster();
    const id = toaster.toast("a");
    toaster.dismiss(id);
    toaster.remove(id);
    expect(toaster.getToast(id)).toBeUndefined();
  });

  it("is safe to remove a toast twice", () => {
    const toaster = createToaster();
    const id = toaster.toast("a");
    toaster.dismiss(id);
    toaster.remove(id);
    const listener = vi.fn();
    toaster.subscribe(listener);
    expect(() => {
      toaster.remove(id);
    }).not.toThrow();
    expect(listener).not.toHaveBeenCalled();
  });

  it("ends a toast that is removed while it is still open, like a dismiss", () => {
    const onDismiss = vi.fn();
    const toaster = createToaster();
    const id = toaster.toast({ title: "a", onDismiss });
    toaster.remove(id);
    expect(toaster.getToast(id)).toBeUndefined();
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });
});

describe("createToaster: max and the queue", () => {
  it("shows at most max toasts and queues the rest in order", () => {
    const toaster = createToaster({ max: 2 });
    toaster.toast({ id: "a", title: "a" });
    toaster.toast({ id: "b", title: "b" });
    toaster.toast({ id: "c", title: "c" });
    toaster.toast({ id: "d", title: "d" });
    expect(states(toaster)).toEqual([
      ["a", "open"],
      ["b", "open"],
      ["c", "queued"],
      ["d", "queued"],
    ]);
  });

  it("defaults to three visible toasts", () => {
    const toaster = createToaster();
    for (const id of ["a", "b", "c", "d"]) toaster.toast({ id, title: id });
    expect(states(toaster).map(([, state]) => state)).toEqual(["open", "open", "open", "queued"]);
  });

  it("shows the oldest queued toast when a toast is dismissed", () => {
    const toaster = createToaster({ max: 1 });
    toaster.toast({ id: "a", title: "a" });
    toaster.toast({ id: "b", title: "b" });
    toaster.toast({ id: "c", title: "c" });
    toaster.dismiss("a");
    expect(states(toaster)).toEqual([
      ["a", "closed"],
      ["b", "open"],
      ["c", "queued"],
    ]);
  });

  it("shows a queued toast when a toast is removed", () => {
    const toaster = createToaster({ max: 1 });
    toaster.toast({ id: "a", title: "a" });
    toaster.toast({ id: "b", title: "b" });
    toaster.remove("a");
    expect(states(toaster)).toEqual([["b", "open"]]);
  });

  it("clamps max to at least one", () => {
    expect(resolveToasterOptions({ max: 0 }).max).toBe(1);
    expect(resolveToasterOptions({ max: Number.NaN }).max).toBe(3);
    expect(resolveToasterOptions({ max: Infinity }).max).toBe(Infinity);
  });
});

describe("createToaster: order of the visible toasts", () => {
  function ids(placement: "top" | "bottom-start", closeFirst = false) {
    const toaster = createToaster({ placement, max: 3 });
    for (const id of ["a", "b", "c", "d"]) toaster.toast({ id, title: id });
    if (closeFirst) toaster.dismiss("a");
    return selectToastIds(toaster.getSnapshot());
  }

  it("lists the newest last for a bottom placement, so it sits at the bottom edge", () => {
    expect(ids("bottom-start")).toEqual(["a", "b", "c"]);
  });

  it("lists the newest first for a top placement, so it sits at the top edge", () => {
    expect(ids("top")).toEqual(["c", "b", "a"]);
  });

  it("keeps a closed toast in place while it plays its exit", () => {
    expect(ids("bottom-start", true)).toEqual(["a", "b", "c", "d"]);
    expect(ids("top", true)).toEqual(["d", "c", "b", "a"]);
  });

  it("leaves queued toasts out", () => {
    const toaster = createToaster({ max: 1 });
    toaster.toast({ id: "a", title: "a" });
    toaster.toast({ id: "b", title: "b" });
    expect(selectToasterToasts(toaster.getSnapshot()).map((toast) => toast.id)).toEqual(["a"]);
  });
});

describe("createToaster: snapshot identity", () => {
  it("keeps the identity of the toasts that did not change", () => {
    const toaster = createToaster();
    const a = toaster.toast("a");
    const b = toaster.toast("b");
    const before = toaster.getSnapshot();
    toaster.update(b, { title: "b2" });
    const after = toaster.getSnapshot();
    expect(after).not.toBe(before);
    expect(selectToast(after, a)).toBe(selectToast(before, a));
    expect(selectToast(after, b)).not.toBe(selectToast(before, b));
  });

  it("keeps the identity of the other toasts when one is dismissed or removed", () => {
    const toaster = createToaster();
    const a = toaster.toast("a");
    const b = toaster.toast("b");
    const first = toaster.getToast(a);
    toaster.dismiss(b);
    expect(toaster.getToast(a)).toBe(first);
    toaster.remove(b);
    expect(toaster.getToast(a)).toBe(first);
  });

  it("does not notify when nothing changed", () => {
    const toaster = createToaster();
    const id = toaster.toast({ title: "a", duration: 1000 });
    const listener = vi.fn();
    toaster.subscribe(listener);
    const snapshot = toaster.getSnapshot();
    toaster.update(id, { title: "a", duration: 1000 });
    toaster.dismiss("nope");
    toaster.remove("nope");
    expect(listener).not.toHaveBeenCalled();
    expect(toaster.getSnapshot()).toBe(snapshot);
  });

  it("notifies once per change and stops after unsubscribe", () => {
    const toaster = createToaster();
    const listener = vi.fn();
    const stop = toaster.subscribe(listener);
    const id = toaster.toast("a");
    toaster.update(id, { title: "b" });
    expect(listener).toHaveBeenCalledTimes(2);
    stop();
    toaster.dismiss(id);
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it("keeps the options with their defaults as the props of the snapshot", () => {
    const toaster = createToaster({ placement: "top" });
    expect(toaster.getSnapshot().props).toMatchObject({
      placement: "top",
      duration: 5000,
      max: 3,
      label: "Notifications",
      hotkey: ["F8"],
      pauseOnInteraction: true,
      pauseOnPageIdle: true,
      closeLabel: "Close",
    });
    // The region follows the document unless the option is given.
    expect(toaster.getSnapshot().props.dir).toBeUndefined();
    expect(createToaster({ dir: "rtl" }).getSnapshot().props.dir).toBe("rtl");
    toaster.toast("a");
    expect(toaster.getSnapshot().props).toBe(toaster.service.getSnapshot().props);
  });
});

describe("createToaster: onDismiss and onAutoClose", () => {
  it("calls onDismiss once when code dismisses the toast", () => {
    const onDismiss = vi.fn();
    const onAutoClose = vi.fn();
    const toaster = createToaster();
    const id = toaster.toast({ title: "a", onDismiss, onAutoClose });
    toaster.dismiss(id);
    toaster.dismiss(id);
    toaster.remove(id);
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(onAutoClose).not.toHaveBeenCalled();
  });

  it("calls onAutoClose once when the lifetime ends the toast", () => {
    const onDismiss = vi.fn();
    const onAutoClose = vi.fn();
    const toaster = createToaster();
    const id = toaster.toast({ title: "a", onDismiss, onAutoClose });
    toaster.autoClose(id);
    toaster.autoClose(id);
    toaster.dismiss(id);
    toaster.remove(id);
    expect(onAutoClose).toHaveBeenCalledTimes(1);
    expect(onDismiss).not.toHaveBeenCalled();
  });

  it("calls onDismiss for every toast a dismiss-all ends, queued ones included", () => {
    const first = vi.fn();
    const queued = vi.fn();
    const toaster = createToaster({ max: 1 });
    toaster.toast({ title: "a", onDismiss: first });
    toaster.toast({ title: "b", onDismiss: queued });
    toaster.dismiss();
    expect(first).toHaveBeenCalledTimes(1);
    expect(queued).toHaveBeenCalledTimes(1);
  });

  it("does not auto-close a queued or closed toast", () => {
    const onAutoClose = vi.fn();
    const toaster = createToaster({ max: 1 });
    toaster.toast("a");
    const queued = toaster.toast({ title: "b", onAutoClose });
    toaster.autoClose(queued);
    expect(toaster.getToast(queued)?.state).toBe("queued");
    expect(onAutoClose).not.toHaveBeenCalled();
  });

  it("runs the callback after the store settled, so it may add a toast", () => {
    const toaster = createToaster();
    const id = toaster.toast({
      title: "a",
      onDismiss: () => {
        toaster.toast({ id: "next", title: "next" });
      },
    });
    toaster.dismiss(id);
    expect(toaster.getToast("next")?.state).toBe("open");
    expect(toaster.getToast(id)?.state).toBe("closed");
  });

  it("runs every callback and rethrows the first error", () => {
    const second = vi.fn();
    const toaster = createToaster();
    toaster.toast({
      title: "a",
      onDismiss: () => {
        throw new Error("boom");
      },
    });
    toaster.toast({ title: "b", onDismiss: second });
    expect(() => {
      toaster.dismiss();
    }).toThrow("boom");
    expect(second).toHaveBeenCalledTimes(1);
  });
});

describe("reduceToaster", () => {
  const props = resolveToasterOptions();
  const empty: ToasterContext = { toasts: [] };

  it("returns the same context for an event that changes nothing", () => {
    expect(reduceToaster(empty, { type: "DISMISS" }, props)).toBe(empty);
    expect(reduceToaster(empty, { type: "REMOVE", id: "x" }, props)).toBe(empty);
    expect(reduceToaster(empty, { type: "UPDATE", id: "x", patch: {} }, props)).toBe(empty);
  });

  it("opens a new toast when there is room", () => {
    const next = reduceToaster(empty, { type: "ADD", id: "a", options: { title: "a" } }, props);
    expect(next.toasts).toHaveLength(1);
    expect(next.toasts[0]?.state).toBe("open");
  });
});

describe("createToaster: promise", () => {
  it("shows a loading toast and turns it into a success toast when the promise resolves", async () => {
    const toaster = createToaster();
    let resolve!: (value: string) => void;
    const pending = new Promise<string>((done) => {
      resolve = done;
    });
    const result = toaster.promise(pending, {
      loading: "Saving",
      success: "Saved",
      error: "Failed",
    });
    const [loading] = toaster.getSnapshot().context.toasts;
    expect(loading).toMatchObject({ title: "Saving", type: "loading" });
    resolve("ok");
    await result;
    const toasts = toaster.getSnapshot().context.toasts;
    expect(toasts).toHaveLength(1);
    expect(toasts[0]).toMatchObject({ id: loading?.id, title: "Saved", type: "success" });
  });

  it("turns the toast into an error toast when the promise rejects", async () => {
    const toaster = createToaster();
    const failure = new Error("nope");
    const result = toaster.promise(Promise.reject(failure), {
      loading: "Saving",
      success: "Saved",
      error: "Failed",
    });
    await expect(result).rejects.toBe(failure);
    expect(toaster.getSnapshot().context.toasts[0]).toMatchObject({
      title: "Failed",
      type: "error",
    });
  });

  it("builds the final toast from the result with a function", async () => {
    const toaster = createToaster();
    await toaster.promise(Promise.resolve({ name: "report.pdf" }), {
      loading: "Uploading",
      success: (file) => ({ title: "Uploaded", description: file.name }),
      error: "Failed",
    });
    expect(toaster.getSnapshot().context.toasts[0]).toMatchObject({
      title: "Uploaded",
      description: "report.pdf",
    });
  });

  it("builds the final toast from the error with a function", async () => {
    const toaster = createToaster();
    await toaster
      .promise(Promise.reject(new Error("quota")), {
        loading: "Uploading",
        success: "Uploaded",
        error: (error) => `Failed: ${(error as Error).message}`,
      })
      .catch(() => undefined);
    expect(toaster.getSnapshot().context.toasts[0]?.title).toBe("Failed: quota");
  });

  it("accepts a function that returns the promise", async () => {
    const toaster = createToaster();
    const start = vi.fn(() => Promise.resolve(42));
    const result = await toaster.promise(start, {
      loading: "Working",
      success: (value) => `Got ${value}`,
      error: "Failed",
    });
    expect(start).toHaveBeenCalledTimes(1);
    expect(result).toBe(42);
    expect(toaster.getSnapshot().context.toasts[0]?.title).toBe("Got 42");
  });

  it("treats a function that throws before it returns a promise as a rejection", async () => {
    const toaster = createToaster();
    const result = toaster.promise(
      () => {
        throw new Error("sync");
      },
      { loading: "Working", success: "Done", error: "Failed" },
    );
    await expect(result).rejects.toThrow("sync");
    expect(toaster.getSnapshot().context.toasts[0]?.type).toBe("error");
  });

  it("returns a promise that passes the result through", async () => {
    const toaster = createToaster();
    const value = { id: 1 };
    await expect(
      toaster.promise(Promise.resolve(value), { loading: "a", success: "b", error: "c" }),
    ).resolves.toBe(value);
  });

  it("does not bring back a loading toast that was dismissed before the promise settled", async () => {
    const toaster = createToaster();
    let resolve!: () => void;
    const pending = new Promise<void>((done) => {
      resolve = done;
    });
    const result = toaster.promise(pending, { loading: "a", success: "b", error: "c" });
    toaster.dismiss();
    resolve();
    await result;
    expect(toaster.getSnapshot().context.toasts[0]).toMatchObject({
      title: "a",
      state: "closed",
    });
  });

  it("does not bring back a loading toast that was removed before the promise settled", async () => {
    const toaster = createToaster();
    const id = toaster.loading("a");
    const result = toaster.promise(Promise.resolve(), {
      loading: { id, title: "a" },
      success: "b",
      error: "c",
    });
    toaster.remove(id);
    await result;
    expect(toaster.getToast(id)).toBeUndefined();
  });

  it("restarts the lifetime with the default duration when the toast turns into a success", async () => {
    const toaster = createToaster({ duration: 4000 });
    const result = toaster.promise(Promise.resolve(), {
      loading: "a",
      success: "b",
      error: "c",
    });
    const loading = toaster.getSnapshot().context.toasts[0];
    await result;
    const done = toaster.getSnapshot().context.toasts[0];
    expect(done?.duration).toBeUndefined();
    expect(loading && done && getToastDuration(loading, toaster.getSnapshot().props)).toBe(
      Infinity,
    );
    expect(done && getToastDuration(done, toaster.getSnapshot().props)).toBe(4000);
    expect(done?.lifetime).toBe((loading?.lifetime ?? 0) + 1);
  });

  it("does not carry the loading options into the final toast", async () => {
    const toaster = createToaster();
    await toaster.promise(Promise.resolve(), {
      loading: { title: "a", description: "wait", dismissible: false, duration: 60_000 },
      success: "b",
      error: "c",
    });
    expect(toaster.getSnapshot().context.toasts[0]).toMatchObject({
      description: undefined,
      dismissible: true,
      duration: undefined,
    });
  });

  it("closes the loading toast when no message is given for the outcome", async () => {
    const toaster = createToaster();
    await toaster.promise(Promise.resolve(), { loading: "a" });
    expect(toaster.getSnapshot().context.toasts[0]?.state).toBe("closed");
  });
});
