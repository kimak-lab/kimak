// @vitest-environment node
import { render } from "svelte/server";
import { describe, expect, it } from "vitest";
import Example from "./__fixtures__/example.svelte";
import FullExample from "./__fixtures__/full-example.svelte";
import TwinExample from "./__fixtures__/twin-example.svelte";

describe("ContextMenu on the server", () => {
  it("renders only the area on the server, with the id the client will render", () => {
    const { body } = render(Example, { props: { id: "page" } });
    expect(body).toContain('id="page:trigger"');
    expect(body).toContain('data-slot="trigger"');
    expect(body).toContain('data-state="closed"');
    expect(body).not.toContain('role="menu"');
  });

  it("renders a menu with every part without touching the document", () => {
    const { body } = render(FullExample);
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
