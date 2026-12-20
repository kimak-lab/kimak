// @vitest-environment node
import { render } from "svelte/server";
import { describe, expect, it } from "vitest";
import Example from "./__fixtures__/example.svelte";
import TwinExample from "./__fixtures__/twin-example.svelte";

/** The server-rendered opening tag of every element of the radio group with `slot`. */
const tags = (html: string, slot: "root" | "item" | "indicator" | "hiddenInput") =>
  [...html.matchAll(/<[a-z]+\s[^>]*>/g)]
    .map((match) => match[0])
    .filter(
      (tag) => tag.includes('data-scope="radio-group"') && tag.includes(`data-slot="${slot}"`),
    );

const isChecked = (tag: string) => /\schecked(\s|=|>|\/)/.test(tag);

describe("RadioGroup on the server", () => {
  it("makes the root the only tab stop, with no DOM read", () => {
    const { body } = render(Example, { props: { defaultValue: "pro" } });
    const [root] = tags(body, "root");
    const items = tags(body, "item");
    expect(root).toContain('tabindex="0"');
    expect(root).toContain('role="radiogroup"');
    expect(items).toHaveLength(3);
    for (const item of items) {
      expect(item).toContain('role="radio"');
      expect(item).toContain('tabindex="-1"');
    }
    expect(items[1]).toContain('aria-checked="true"');
    expect(items[0]).toContain('aria-checked="false"');
  });

  it("writes the checked attribute of the checked item's hidden input only", () => {
    const { body } = render(Example, { props: { defaultValue: "pro" } });
    const inputs = tags(body, "hiddenInput");
    expect(inputs).toHaveLength(3);
    expect(inputs.map(isChecked)).toEqual([false, true, false]);
    expect(inputs[1]).toContain('value="pro"');
    expect(inputs[1]).toContain('name="plan"');
  });

  it("writes no checked attribute while no item is checked", () => {
    const { body } = render(Example);
    expect(tags(body, "hiddenInput").some(isChecked)).toBe(false);
    expect(tags(body, "item").every((tag) => tag.includes('aria-checked="false"'))).toBe(true);
  });

  it("renders the indicator of the checked item only", () => {
    const { body } = render(Example, { props: { defaultValue: "team" } });
    expect(tags(body, "indicator")).toHaveLength(1);
  });

  it("renders ids from $props.id() that differ per root", () => {
    const { body } = render(TwinExample);
    const ids = tags(body, "root").map((tag) => tag.match(/\sid="([^"]+)"/)?.[1]);
    expect(ids).toHaveLength(2);
    expect(ids[0]).toMatch(/^kimak-.+/);
    expect(ids[0]).not.toBe(ids[1]);
  });
});
