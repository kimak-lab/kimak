// @vitest-environment node
import { render } from "svelte/server";
import { describe, expect, it } from "vitest";
import Example from "./__fixtures__/example.svelte";
import TwinExample from "./__fixtures__/twin-example.svelte";

describe("HoverCard on the server", () => {
  it("renders the trigger while closed, without content", () => {
    const { body } = render(Example);
    expect(body).toContain('data-slot="trigger"');
    expect(body).toContain('data-state="closed"');
    expect(body).not.toContain('data-slot="content"');
  });

  it("renders the trigger open without touching the document", () => {
    const { body } = render(Example, { props: { defaultOpen: true } });
    expect(body).toContain('data-slot="trigger"');
    expect(body).toContain('data-state="open"');
    // The portal renders nothing on the server, so the markup matches the first client render.
    expect(body).not.toContain('data-slot="content"');
  });

  it("renders no ARIA on the trigger", () => {
    const { body } = render(Example, { props: { defaultOpen: true } });
    expect(body).not.toContain("aria-");
  });

  it("renders ids from $props.id() that differ per root", () => {
    const { body } = render(TwinExample);
    const ids = [...body.matchAll(/\sid="([^"]+:trigger)"/g)].map((match) => match[1]);
    expect(ids).toHaveLength(2);
    expect(ids[0]).toMatch(/^kimak-.+/);
    expect(ids[0]).not.toBe(ids[1]);
  });
});
