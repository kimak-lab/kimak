import { describe, expect, it, vi } from "vitest";
import { createToastFunction } from "./toast.function.js";
import { createToaster } from "./toast.toaster.js";

function setup() {
  const toaster = createToaster();
  return { toaster, toast: createToastFunction(toaster) };
}

describe("createToastFunction", () => {
  it("shows a toast from a title and from options, and returns the id", () => {
    const { toaster, toast } = setup();
    const first = toast("Saved");
    const second = toast({ title: "Deleted", description: "Gone", type: "warning" });
    expect(toaster.getToast(first)).toMatchObject({ title: "Saved", type: "default" });
    expect(toaster.getToast(second)).toMatchObject({
      title: "Deleted",
      description: "Gone",
      type: "warning",
    });
  });

  it("shows a toast from a title and options, and returns the id", () => {
    const { toaster, toast } = setup();
    const id = toast("Deleted", {
      description: "Gone",
      type: "warning",
      duration: 1000,
      id: "gone",
    });
    expect(id).toBe("gone");
    expect(toaster.getToast(id)).toMatchObject({
      title: "Deleted",
      description: "Gone",
      type: "warning",
      duration: 1000,
    });
    expect(toaster.getToast(toast("Saved", {}))).toMatchObject({ title: "Saved", type: "default" });
  });

  it("takes the title from the first argument, whatever the options hold", () => {
    const { toaster, toast } = setup();
    const options = { description: "d", title: "from the options" };
    // Not allowed by the types; a call that slipped past them must not change the title.
    const id = toast("from the call", options as { description: string });
    expect(toaster.getToast(id)?.title).toBe("from the call");
  });

  it("rejects options after an options object, and a non-string title, in the types", () => {
    const { toast } = setup();
    // @ts-expect-error `toast({ … }, options)` has no signature.
    expect(typeof toast({ title: "a" }, { description: "b" })).toBe("string");
    // @ts-expect-error The title is a string; the options of the toast go in the other form.
    expect(typeof toast(42)).toBe("string");
  });

  it("has a shorthand method for every type", () => {
    const { toaster, toast } = setup();
    const ids = {
      success: toast.success("a", { description: "d" }),
      error: toast.error("b"),
      warning: toast.warning("c"),
      info: toast.info("d"),
      loading: toast.loading("e"),
    };
    for (const [type, id] of Object.entries(ids)) {
      expect(toaster.getToast(id)?.type).toBe(type);
    }
    expect(toaster.getToast(ids.success)?.description).toBe("d");
  });

  it("updates and dismisses through the toaster it wraps", () => {
    const { toaster, toast } = setup();
    const onDismiss = vi.fn();
    const id = toast({ title: "Working", type: "loading", onDismiss });
    toast.update(id, { title: "Done", type: "success" });
    expect(toaster.getToast(id)).toMatchObject({ title: "Done", type: "success" });
    toast.dismiss(id);
    expect(toaster.getToast(id)?.state).toBe("closed");
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("dismisses every toast without an id", () => {
    const { toaster, toast } = setup();
    toast("a");
    toast("b");
    toast.dismiss();
    expect(toaster.getSnapshot().context.toasts.map((item) => item.state)).toEqual([
      "closed",
      "closed",
    ]);
  });

  it("turns a promise into a loading toast and then a result", async () => {
    const { toaster, toast } = setup();
    const result = toast.promise(Promise.resolve(42), {
      loading: { id: "job", title: "Saving…" },
      success: (value) => `Saved ${value}`,
      error: "Failed",
    });
    expect(toaster.getToast("job")).toMatchObject({ title: "Saving…", type: "loading" });
    await expect(result).resolves.toBe(42);
    expect(toaster.getToast("job")).toMatchObject({ title: "Saved 42", type: "success" });
  });

  it("shares its toasts with the toaster and with another facade of it", () => {
    const { toaster, toast } = setup();
    const other = createToastFunction(toaster);
    const id = toaster.success("from the toaster");
    other.dismiss(id);
    expect(toaster.getToast(id)?.state).toBe("closed");
    toast("from the facade");
    expect(toaster.getSnapshot().context.toasts).toHaveLength(2);
  });

  it("keeps two facades with two toasters apart", () => {
    const first = setup();
    const second = setup();
    first.toast("only here");
    expect(second.toaster.getSnapshot().context.toasts).toEqual([]);
  });

  it("works where there is no document", () => {
    expect(typeof document).toBe("undefined");
    const { toaster, toast } = setup();
    toast.success("x");
    expect(toaster.getSnapshot().context.toasts).toHaveLength(1);
  });
});
