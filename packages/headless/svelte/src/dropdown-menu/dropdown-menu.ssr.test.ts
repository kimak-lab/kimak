// @vitest-environment node
import { render } from "svelte/server";
import { describe, expect, it } from "vitest";
import Example from "./__fixtures__/example.svelte";
import FullExample from "./__fixtures__/full-example.svelte";
import TwinExample from "./__fixtures__/twin-example.svelte";

describe("DropdownMenu on the server", () => {
  it("renders only the trigger on the server, closed, with the ids the client will render", () => {
    const { body } = render(Example, { props: { id: "file" } });
    expect(body).toContain('id="file:trigger"');
    expect(body).toContain('data-slot="trigger"');
    expect(body).toContain('aria-expanded="false"');
    expect(body).not.toContain('role="menu"');
  });

  it("renders the trigger open without touching the document", () => {
    const { body } = render(Example, { props: { id: "file", defaultOpen: true } });
    // An open menu is portalled, and the portal renders nothing on the server, so the markup
    // matches the first client render.
    expect(body).not.toContain('role="menu"');
    expect(body).not.toContain('role="menuitem"');
    expect(body).toContain('aria-expanded="true"');
    expect(body).toContain('data-state="open"');
  });

  it("renders a menu with every part without touching the document", () => {
    const { body } = render(FullExample, { props: { defaultOpen: true } });
    expect(body).toContain('data-slot="trigger"');
    expect(body).not.toContain('role="menu"');
  });

  it("renders ids from $props.id() that differ per root", () => {
    const { body } = render(TwinExample);
    const ids = [...body.matchAll(/\sid="([^"]+:trigger)"/g)].map((match) => match[1]);
    expect(ids).toHaveLength(2);
    expect(ids[0]).toMatch(/^kimak-.+/);
    expect(ids[0]).not.toBe(ids[1]);
  });
});
