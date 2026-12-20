// @vitest-environment node
import { render } from "svelte/server";
import { describe, expect, it } from "vitest";
import Example from "./__fixtures__/example.svelte";
import FieldExample from "./__fixtures__/field-example.svelte";
import { fruitItems } from "./__fixtures__/helpers.js";
import TwinExample from "./__fixtures__/twin-example.svelte";

/** The server-rendered opening tag of every element of the select with `slot`. */
const tags = (html: string, slot: "trigger" | "hiddenInput" | "value") =>
  [...html.matchAll(/<[a-z]+\s[^>]*>/g)]
    .map((match) => match[0])
    .filter((tag) => tag.includes('data-scope="select"') && tag.includes(`data-slot="${slot}"`));

describe("Select on the server", () => {
  it("renders the trigger with the label from items and the hidden value, closed", () => {
    const { body } = render(Example, {
      props: { id: "fruit", defaultValue: "cherry", items: fruitItems },
    });
    const [trigger] = tags(body, "trigger");
    expect(trigger).toContain('id="fruit"');
    expect(trigger).toContain('role="combobox"');
    expect(trigger).toContain('aria-expanded="false"');
    expect(trigger).not.toContain("data-placeholder");
    expect(body).toContain("Cherry");
    const [input] = tags(body, "hiddenInput");
    expect(input).toContain('value="cherry"');
    expect(input).toContain('aria-hidden="true"');
    expect(input).not.toContain(" id=");
    expect(body).not.toContain('role="listbox"');
  });

  it("renders the placeholder and an empty hidden value while nothing is selected", () => {
    const { body } = render(Example, { props: { id: "fruit" } });
    const [trigger] = tags(body, "trigger");
    expect(trigger).toContain("data-placeholder");
    expect(body).toContain("Pick a fruit");
    expect(tags(body, "hiddenInput")[0]).toContain('value=""');
  });

  it("renders the trigger open without touching the document", () => {
    const { body } = render(Example, { props: { id: "fruit", defaultOpen: true } });
    // An open list is portalled, and the portal renders nothing on the server, so the markup
    // matches the first client render.
    expect(body).not.toContain('role="listbox"');
    expect(body).not.toContain('role="option"');
    expect(tags(body, "trigger")[0]).toContain('aria-expanded="true"');
    expect(tags(body, "trigger")[0]).toContain('data-state="open"');
  });

  it("renders the name, the form, the autocomplete hint, and the flags on the hidden input", () => {
    const { body } = render(Example, {
      props: {
        name: "fruit",
        form: "order",
        autoComplete: "country",
        required: true,
        defaultValue: "plum",
      },
    });
    const [input] = tags(body, "hiddenInput");
    expect(input).toContain('name="fruit"');
    expect(input).toContain('form="order"');
    expect(input).toContain('autocomplete="country"');
    expect(input).toContain("required");
    expect(input).toContain('value="plum"');
    expect(tags(body, "trigger")[0]).toContain('aria-required="true"');
  });

  it("renders a select inside a field with the field's control id and the value", () => {
    const { body } = render(FieldExample, {
      props: { select: { defaultValue: "apple" }, invalid: true },
    });
    const [trigger] = tags(body, "trigger");
    expect(trigger).toMatch(/\sid="[^"]+"/);
    expect(trigger).toContain('aria-invalid="true"');
    expect(trigger).toContain('data-invalid=""');
    expect(tags(body, "hiddenInput")[0]).toContain('value="apple"');
    expect(tags(body, "hiddenInput")[0]).toContain('name="fruit"');
    expect(body).toContain("Apple");
    expect(body).not.toContain('role="listbox"');
  });

  it("renders ids from $props.id() that differ per root", () => {
    const { body } = render(TwinExample);
    const ids = tags(body, "trigger").map((tag) => tag.match(/\sid="([^"]+)"/)?.[1]);
    expect(ids).toHaveLength(2);
    expect(ids[0]).toMatch(/^kimak-.+/);
    expect(ids[0]).not.toBe(ids[1]);
  });
});
