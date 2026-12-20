// @vitest-environment node
import { render } from "svelte/server";
import { describe, expect, it } from "vitest";
import Example from "./__fixtures__/example.svelte";
import TwinExample from "./__fixtures__/twin-example.svelte";

/** The server-rendered opening tag of every element of the accordion with `slot`. */
const tags = (html: string, slot: "root" | "item" | "header" | "trigger" | "content" | "body") =>
  [...html.matchAll(/<[a-z0-9]+\s[^>]*>/g)]
    .map((match) => match[0])
    .filter((tag) => tag.includes('data-scope="accordion"') && tag.includes(`data-slot="${slot}"`));

describe("Accordion on the server", () => {
  it("renders each item with a heading around a button trigger", () => {
    const { body } = render(Example);
    expect(tags(body, "item")).toHaveLength(3);
    const headers = tags(body, "header");
    expect(headers).toHaveLength(3);
    for (const header of headers) expect(header.startsWith("<h3")).toBe(true);
    const triggers = tags(body, "trigger");
    expect(triggers).toHaveLength(3);
    for (const trigger of triggers) {
      expect(trigger.startsWith("<button")).toBe(true);
      expect(trigger).toContain('type="button"');
      expect(trigger).toContain('aria-expanded="false"');
      // Every trigger is a tab stop: there is no roving tabindex to render.
      expect(trigger).not.toContain("tabindex");
    }
  });

  it("renders the open item and only its content", () => {
    const { body } = render(Example, { props: { defaultValue: ["returns"] } });
    const triggers = tags(body, "trigger");
    expect(triggers[1]).toContain('aria-expanded="true"');
    expect(triggers[1]).toContain('data-state="open"');
    expect(triggers[0]).toContain('aria-expanded="false"');
    expect(triggers[0]).toContain('data-state="closed"');
    const contents = tags(body, "content");
    expect(contents).toHaveLength(1);
    expect(contents[0]).toContain('role="region"');
    expect(contents[0]).toContain('data-state="open"');
    expect(tags(body, "body")).toHaveLength(1);
    expect(body).toContain("Returns content");
    expect(body).not.toContain("Shipping content");
    expect(tags(body, "item")[1]).toContain('data-state="open"');
  });

  it("renders several open items in multiple mode", () => {
    const { body } = render(Example, {
      props: { multiple: true, defaultValue: ["shipping", "support"] },
    });
    expect(tags(body, "content")).toHaveLength(2);
    expect(body).toContain("Shipping content");
    expect(body).toContain("Support content");
    expect(body).not.toContain("Returns content");
  });

  it("renders the disabled state on the root, the items, and the triggers", () => {
    const { body } = render(Example, { props: { disabled: true } });
    expect(tags(body, "root")[0]).toContain("data-disabled");
    for (const item of tags(body, "item")) expect(item).toContain("data-disabled");
    for (const trigger of tags(body, "trigger")) expect(trigger).toMatch(/\sdisabled(\s|=|>)/);
  });

  it("renders force-mounted contents hidden while closed", () => {
    const { body } = render(Example, {
      props: { forceMountContent: true, defaultValue: ["returns"] },
    });
    const contents = tags(body, "content");
    expect(contents).toHaveLength(3);
    expect(contents.filter((content) => content.includes("hidden"))).toHaveLength(2);
    expect(contents[1]).not.toContain("hidden");
  });

  it("renders ids from $props.id() that differ per root", () => {
    const { body } = render(TwinExample);
    const ids = tags(body, "root").map((tag) => tag.match(/\sid="([^"]+)"/)?.[1]);
    expect(ids).toHaveLength(2);
    expect(ids[0]).toMatch(/^kimak-.+/);
    expect(ids[0]).not.toBe(ids[1]);
    const triggerIds = tags(body, "trigger").map((tag) => tag.match(/\sid="([^"]+)"/)?.[1]);
    expect(triggerIds[0]).not.toBe(triggerIds[1]);
  });
});
