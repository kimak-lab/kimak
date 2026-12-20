// @vitest-environment node
import { render } from "svelte/server";
import { describe, expect, it } from "vitest";
import Example from "./__fixtures__/example.svelte";
import ToolbarExample from "./__fixtures__/toolbar-example.svelte";
import TwinExample from "./__fixtures__/twin-example.svelte";

describe("Tooltip on the server", () => {
  it("renders the trigger while closed, without content", () => {
    const { body } = render(Example);
    expect(body).toContain('data-slot="trigger"');
    expect(body).toContain('data-state="closed"');
    expect(body).not.toContain('role="tooltip"');
  });

  it("renders the trigger open without touching the document", () => {
    const { body } = render(Example, { props: { defaultOpen: true } });
    expect(body).toContain('data-slot="trigger"');
    expect(body).toContain('data-state="open"');
    // The portal renders nothing on the server, so the markup matches the first client render.
    expect(body).not.toContain('role="tooltip"');
  });

  it("renders the tooltips of a provider", () => {
    const { body } = render(ToolbarExample, { props: { provider: { openDelay: 100 } } });
    expect(body).toContain("Bold");
    expect(body).toContain("Italic");
  });

  it("renders ids from $props.id() that differ per root", () => {
    const { body } = render(TwinExample);
    const ids = [...body.matchAll(/\sid="([^"]+:trigger)"/g)].map((match) => match[1]);
    expect(ids).toHaveLength(2);
    expect(ids[0]).toMatch(/^kimak-.+/);
    expect(ids[0]).not.toBe(ids[1]);
  });
});
