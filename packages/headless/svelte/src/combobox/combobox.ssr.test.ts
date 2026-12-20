// @vitest-environment node
import { render } from "svelte/server";
import { describe, expect, it } from "vitest";
import Example from "./__fixtures__/example.svelte";
import FieldExample from "./__fixtures__/field-example.svelte";
import TwinExample from "./__fixtures__/twin-example.svelte";

/** The server-rendered opening tag of every element of the combobox with `slot`. */
const tags = (html: string, slot: "input" | "hiddenInput" | "control" | "trigger" | "clear") =>
  [...html.matchAll(/<[a-z]+\s[^>]*>/g)]
    .map((match) => match[0])
    .filter((tag) => tag.includes('data-scope="combobox"') && tag.includes(`data-slot="${slot}"`));

describe("Combobox on the server", () => {
  it("renders the input on the server with the label from items and the hidden value", () => {
    const { body } = render(Example, { props: { id: "fruit", defaultValue: ["cherry"] } });
    const [input] = tags(body, "input");
    expect(input).toContain('id="fruit"');
    expect(input).toContain('role="combobox"');
    expect(input).toContain('value="Cherry"');
    expect(input).toContain('aria-expanded="false"');
    expect(input).toContain('autocomplete="off"');
    const [hidden] = tags(body, "hiddenInput");
    expect(hidden).toContain('value="cherry"');
    expect(hidden).toContain('aria-hidden="true"');
    expect(hidden).not.toContain(" id=");
    expect(body).not.toContain('role="listbox"');
    // An open list is portalled, and a portal renders nothing on the server.
    const open = render(Example, { props: { id: "fruit", defaultOpen: true } });
    expect(open.body).not.toContain('role="listbox"');
    expect(open.body).not.toContain('role="option"');
    expect(tags(open.body, "input")[0]).toContain('aria-expanded="true"');
    expect(tags(open.body, "input")[0]).toContain('data-state="open"');
  });

  it("renders an empty input and an empty hidden value while nothing is selected", () => {
    const { body } = render(Example, { props: { id: "fruit" } });
    expect(tags(body, "input")[0]).toContain('value=""');
    expect(tags(body, "hiddenInput")[0]).toContain('value=""');
    // The clear button is rendered only while there is something to clear.
    expect(tags(body, "clear")).toHaveLength(0);
    expect(tags(body, "trigger")).toHaveLength(1);
  });

  it("renders the clear button while a value is selected", () => {
    const { body } = render(Example, { props: { id: "fruit", defaultValue: ["plum"] } });
    expect(tags(body, "clear")).toHaveLength(1);
  });

  it("renders the name, the form, and the flags on the hidden input, and none on the visible one", () => {
    const { body } = render(Example, {
      props: { name: "fruit", form: "order", required: true, defaultValue: ["plum"] },
    });
    const [hidden] = tags(body, "hiddenInput");
    expect(hidden).toContain('name="fruit"');
    expect(hidden).toContain('form="order"');
    expect(hidden).toContain("required");
    expect(hidden).toContain('value="plum"');
    const [input] = tags(body, "input");
    expect(input).not.toContain('name="fruit"');
    expect(input).toContain('aria-required="true"');
  });

  it("renders one named hidden input per value with multiple", () => {
    const { body } = render(Example, {
      props: { name: "fruit", multiple: true, defaultValue: ["apple", "cherry"] },
    });
    const hidden = tags(body, "hiddenInput");
    expect(hidden).toHaveLength(3);
    expect(hidden[0]).not.toContain("name=");
    expect(hidden[0]).toContain('value="apple,cherry"');
    expect(hidden[1]).toContain('name="fruit"');
    expect(hidden[1]).toContain('value="apple"');
    expect(hidden[2]).toContain('name="fruit"');
    expect(hidden[2]).toContain('value="cherry"');
    // The text of a multiple combobox is only the search text.
    expect(tags(body, "input")[0]).toContain('value=""');
  });

  it("renders a combobox inside a field with the field's control id and the value", () => {
    const { body } = render(FieldExample, {
      props: { combobox: { defaultValue: ["apple"] }, invalid: true },
    });
    const [input] = tags(body, "input");
    expect(input).toMatch(/\sid="[^"]+"/);
    expect(input).toContain('aria-invalid="true"');
    expect(input).toContain('data-invalid=""');
    expect(input).toContain('value="Apple"');
    expect(tags(body, "hiddenInput")[0]).toContain('value="apple"');
    expect(tags(body, "hiddenInput")[0]).toContain('name="fruit"');
    expect(body).not.toContain('role="listbox"');
  });

  it("renders the disabled, read-only, and invalid states on the input", () => {
    const { body } = render(Example, { props: { disabled: true, readOnly: true, invalid: true } });
    const [input] = tags(body, "input");
    expect(input).toContain("disabled");
    expect(input).toContain("readonly");
    expect(input).toContain('aria-invalid="true"');
  });

  it("renders ids from $props.id() that differ per root", () => {
    const { body } = render(TwinExample);
    const ids = tags(body, "input").map((tag) => tag.match(/\sid="([^"]+)"/)?.[1]);
    expect(ids).toHaveLength(2);
    expect(ids[0]).toMatch(/^kimak-.+/);
    expect(ids[0]).not.toBe(ids[1]);
  });
});
