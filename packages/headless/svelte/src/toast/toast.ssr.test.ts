// @vitest-environment node
import { createToaster } from "@kimak/core";
import { render } from "svelte/server";
import { describe, expect, it, vi } from "vitest";
import CustomExample from "./__fixtures__/custom-example.svelte";
import Example from "./__fixtures__/example.svelte";

describe("Toast on the server", () => {
  it("renders nothing for the region, with or without toasts", () => {
    const toaster = createToaster({ duration: Infinity });
    toaster.success("Saved");
    const { body } = render(Example, { props: { toaster } });
    expect(body).toContain("Outside");
    expect(body).not.toContain("data-scope");
    expect(body).not.toContain("Saved");
    expect(body).not.toContain('role="region"');
  });

  it("renders nothing for a region with a snippet either", () => {
    const toaster = createToaster({ duration: Infinity });
    toaster.error("Failed");
    const { body } = render(CustomExample, { props: { toaster, layout: "parts" } });
    expect(body).toContain("Outside");
    expect(body).not.toContain("data-scope");
    expect(body).not.toContain("Failed");
  });

  it("does not touch the document", () => {
    expect(typeof document).toBe("undefined");
    expect(typeof window).toBe("undefined");
    const toaster = createToaster({ duration: Infinity });
    toaster.info("Early");
    expect(() => render(Example, { props: { toaster } })).not.toThrow();
  });

  it("leaves no listener on the toaster, however many requests render it", () => {
    const toaster = createToaster({ duration: Infinity });
    const subscribe = vi.spyOn(toaster, "subscribe");
    const serviceSubscribe = vi.spyOn(toaster.service, "subscribe");
    toaster.success("Saved");
    for (let request = 0; request < 3; request += 1) {
      render(Example, { props: { toaster } });
    }
    expect(subscribe).not.toHaveBeenCalled();
    expect(serviceSubscribe).not.toHaveBeenCalled();
  });

  it("keeps the toaster usable for the toasts created while rendering", () => {
    const toaster = createToaster({ duration: Infinity });
    render(Example, { props: { toaster } });
    const id = toaster.toast("After the render");
    expect(toaster.getToast(id)?.state).toBe("open");
  });
});
