// @vitest-environment node
import { render } from "svelte/server";
import { describe, expect, it } from "vitest";
import Example from "./__fixtures__/example.svelte";
import TwinExample from "./__fixtures__/twin-example.svelte";

/** The server-rendered opening tag of every element of the tabs with `slot`. */
const tags = (html: string, slot: "root" | "list" | "trigger" | "content") =>
  [...html.matchAll(/<[a-z]+\s[^>]*>/g)]
    .map((match) => match[0])
    .filter((tag) => tag.includes('data-scope="tabs"') && tag.includes(`data-slot="${slot}"`));

describe("Tabs on the server", () => {
  it("makes the list the only tab stop, with no DOM read", () => {
    const { body } = render(Example);
    const [list] = tags(body, "list");
    const triggers = tags(body, "trigger");
    expect(list).toContain('tabindex="0"');
    expect(list).toContain('role="tablist"');
    expect(triggers).toHaveLength(3);
    for (const trigger of triggers) {
      expect(trigger).toContain('role="tab"');
      expect(trigger).toContain('tabindex="-1"');
    }
  });

  it("renders the selected tab and only its panel", () => {
    const { body } = render(Example, { props: { defaultValue: "team" } });
    const triggers = tags(body, "trigger");
    expect(triggers[2]).toContain('aria-selected="true"');
    expect(triggers[2]).toContain('data-state="active"');
    expect(triggers[0]).toContain('aria-selected="false"');
    expect(triggers[0]).toContain('data-state="inactive"');
    const panels = tags(body, "content");
    expect(panels).toHaveLength(1);
    expect(panels[0]).toContain('role="tabpanel"');
    expect(panels[0]).toContain('data-state="active"');
    expect(body).toContain("Team panel");
    expect(body).not.toContain("Account panel");
  });

  it("selects no tab and renders no panel without a value", () => {
    const { body } = render(Example, { props: { defaultValue: undefined } });
    for (const trigger of tags(body, "trigger")) expect(trigger).toContain('aria-selected="false"');
    expect(tags(body, "content")).toHaveLength(0);
  });

  it("renders force-mounted panels hidden", () => {
    const { body } = render(Example, { props: { forceMountPanels: true } });
    const panels = tags(body, "content");
    expect(panels).toHaveLength(3);
    expect(panels.filter((panel) => panel.includes("hidden"))).toHaveLength(2);
    expect(panels[1]).not.toContain("hidden");
  });

  it("renders ids from $props.id() that differ per root", () => {
    const { body } = render(TwinExample);
    const ids = tags(body, "root").map((tag) => tag.match(/\sid="([^"]+)"/)?.[1]);
    expect(ids).toHaveLength(2);
    expect(ids[0]).toMatch(/^kimak-.+/);
    expect(ids[0]).not.toBe(ids[1]);
  });
});
