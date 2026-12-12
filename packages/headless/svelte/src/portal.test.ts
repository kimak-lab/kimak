import { render, screen, waitFor } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import PortalExample from "./__fixtures__/portal-example.svelte";

/** The `display: contents` wrappers that portals have put into `target`. */
function hosts(target: HTMLElement = document.body): HTMLElement[] {
  return [...target.children].filter(
    (child): child is HTMLElement =>
      child instanceof HTMLElement && child.style.display === "contents",
  );
}

describe("Portal", () => {
  it("renders its children into document.body, outside the place it is written in", async () => {
    render(PortalExample, { open: true });
    const first = await screen.findByTestId("first");
    expect(screen.getByTestId("inline").contains(first)).toBe(false);
    expect(first.parentElement?.parentElement).toBe(document.body);
    expect(screen.getByTestId("second").parentElement).toBe(first.parentElement);
  });

  it("keeps its wrapper out of the document while it has no content", async () => {
    render(PortalExample, { open: false });
    // Give the portal the time it would need to attach a wrapper.
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(hosts()).toEqual([]);
    expect(screen.getByTestId("inline").children).toHaveLength(0);
  });

  it("adds the wrapper when content appears and removes it when the content leaves", async () => {
    const view = render(PortalExample, { open: false });
    await view.rerender({ open: true });
    await waitFor(() => expect(hosts()).toHaveLength(1));
    expect(hosts()[0]?.contains(screen.getByTestId("first"))).toBe(true);

    await view.rerender({ open: false });
    await waitFor(() => expect(hosts()).toEqual([]));
  });

  it("renders into the container it is given", async () => {
    const container = document.createElement("section");
    document.body.append(container);
    render(PortalExample, { open: true, container });
    const first = await screen.findByTestId("first");
    expect(first.parentElement?.parentElement).toBe(container);
    expect(hosts()).toEqual([]);
  });

  it("removes the wrapper when the portal is destroyed", async () => {
    const view = render(PortalExample, { open: true });
    await screen.findByTestId("first");
    view.unmount();
    expect(hosts()).toEqual([]);
  });
});
