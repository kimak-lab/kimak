// @vitest-environment node
import { render } from "svelte/server";
import { describe, expect, it } from "vitest";
import Example from "./__fixtures__/example.svelte";
import TwinExample from "./__fixtures__/twin-example.svelte";

/** The server-rendered opening tag of every element of the toggle group with `slot`. */
const tags = (html: string, slot: "root" | "item") =>
  [...html.matchAll(/<[a-z]+\s[^>]*>/g)]
    .map((match) => match[0])
    .filter(
      (tag) => tag.includes('data-scope="toggle-group"') && tag.includes(`data-slot="${slot}"`),
    );

describe("ToggleGroup on the server", () => {
  it("makes the root the only tab stop, with no DOM read", () => {
    const { body } = render(Example, { props: { defaultValue: ["center"] } });
    const [root] = tags(body, "root");
    const items = tags(body, "item");
    expect(root).toContain('tabindex="0"');
    expect(root).toContain('role="group"');
    expect(items).toHaveLength(3);
    for (const item of items) expect(item).toContain('tabindex="-1"');
    expect(items[1]).toContain('aria-pressed="true"');
    expect(items[0]).toContain('aria-pressed="false"');
  });

  it("renders ids from $props.id() that differ per root", () => {
    const { body } = render(TwinExample);
    const ids = tags(body, "root").map((tag) => tag.match(/\sid="([^"]+)"/)?.[1]);
    expect(ids).toHaveLength(2);
    expect(ids[0]).toMatch(/^kimak-.+/);
    expect(ids[0]).not.toBe(ids[1]);
  });
});
