// @vitest-environment node
import { render } from "svelte/server";
import { describe, expect, it } from "vitest";
import Example from "./__fixtures__/example.svelte";
import TwinExample from "./__fixtures__/twin-example.svelte";

/** The server-rendered opening tag of every element of the collapsible with `slot`. */
const tags = (html: string, slot: "root" | "trigger" | "content") =>
  [...html.matchAll(/<[a-z]+\s[^>]*>/g)]
    .map((match) => match[0])
    .filter(
      (tag) => tag.includes('data-scope="collapsible"') && tag.includes(`data-slot="${slot}"`),
    );

describe("Collapsible on the server", () => {
  it("renders the root and a closed trigger, and no content", () => {
    const { body } = render(Example);
    const [root] = tags(body, "root");
    const [trigger] = tags(body, "trigger");
    expect(root).toContain('data-state="closed"');
    expect(trigger).toContain('aria-expanded="false"');
    expect(trigger).toContain('type="button"');
    expect(tags(body, "content")).toHaveLength(0);
    expect(body).not.toContain("More about the details.");
  });

  it("renders the content of a collapsible that starts open", () => {
    const { body } = render(Example, { props: { defaultOpen: true } });
    const [trigger] = tags(body, "trigger");
    const [content] = tags(body, "content");
    expect(trigger).toContain('aria-expanded="true"');
    expect(trigger).toContain('data-state="open"');
    expect(content).toContain('data-state="open"');
    expect(content).not.toContain("hidden");
    expect(body).toContain("More about the details.");
  });

  it("renders force-mounted content hidden while closed", () => {
    const { body } = render(Example, { props: { forceMount: true } });
    const [content] = tags(body, "content");
    expect(content).toContain('data-state="closed"');
    expect(content).toContain("hidden");
  });

  it("renders ids from $props.id() that differ per root", () => {
    const { body } = render(TwinExample);
    const ids = tags(body, "root").map((tag) => tag.match(/\sid="([^"]+)"/)?.[1]);
    expect(ids).toHaveLength(2);
    expect(ids[0]).toMatch(/^kimak-.+/);
    expect(ids[0]).not.toBe(ids[1]);
  });
});
