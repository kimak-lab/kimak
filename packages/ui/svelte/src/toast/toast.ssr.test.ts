// @vitest-environment node
import { render } from "svelte/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import CustomExample from "./__fixtures__/custom-example.svelte";
import { emptyDefaultToaster } from "./__fixtures__/helpers.js";
import { Toaster, toast, toaster } from "./index.js";

afterEach(() => {
  emptyDefaultToaster();
  vi.restoreAllMocks();
});

describe("Toast sugar on the server", () => {
  it("renders nothing on the server and keeps the default toaster usable", () => {
    toast("Early");
    expect(render(Toaster).body).not.toContain("Early");
    expect(render(Toaster).body).not.toContain("data-scope");
    expect(render(CustomExample).body).not.toContain("data-scope");
    expect(toaster.getSnapshot().context.toasts).toHaveLength(1);
  });

  it("creates the default toaster and calls toast without a DOM", () => {
    expect(typeof document).toBe("undefined");
    const id = toast.success("On the server");
    expect(toaster.getToast(id)?.title).toBe("On the server");
    toast.dismiss(id);
  });

  it("leaves no listener on the default toaster, however many requests render it", () => {
    const subscribe = vi.spyOn(toaster, "subscribe");
    toast("Early");
    for (let request = 0; request < 3; request += 1) render(Toaster);
    expect(subscribe).not.toHaveBeenCalled();
  });
});
