// @vitest-environment node
import { render } from "svelte/server";
import { describe, expect, it } from "vitest";
import Example from "./__fixtures__/example.svelte";
import TwinExample from "./__fixtures__/twin-example.svelte";

/** The server-rendered opening tag of every element of the slider with `slot`. */
const tags = (html: string, slot: string) =>
  [...html.matchAll(/<[a-z]+\s[^>]*>/g)]
    .map((match) => match[0])
    .filter((tag) => tag.includes('data-scope="slider"') && tag.includes(`data-slot="${slot}"`));

describe("Slider on the server", () => {
  it("renders positions and hidden input values on the server, without measuring anything", () => {
    const { body } = render(Example, { props: { defaultValue: [20, 70], name: "price" } });
    expect(body).toContain("inset-inline-start: 20%");
    expect(body).toContain("inset-inline-start: 70%");
    expect(body).toContain("inset-inline-end: 30%");
    expect(body).toContain('aria-valuenow="70"');
    const inputs = tags(body, "hiddenInput");
    expect(inputs).toHaveLength(2);
    for (const input of inputs) expect(input).toContain('name="price[]"');
    expect(inputs[0]).toContain('value="20"');
    expect(inputs[1]).toContain('value="70"');
  });

  it("writes the value of a single hidden input under its name", () => {
    const { body } = render(Example, { props: { defaultValue: [35], name: "volume" } });
    const [input] = tags(body, "hiddenInput");
    expect(input).toContain('name="volume"');
    expect(input).toContain('value="35"');
  });

  it("writes touch-action on the root, so a touch drag does not scroll the page", () => {
    const { body } = render(Example, { props: { defaultValue: [20] } });
    expect(tags(body, "root")[0]).toContain("touch-action: none");
  });

  it("renders the hidden inputs after the thumbs, inside the root", () => {
    const { body } = render(Example, { props: { defaultValue: [20, 70] } });
    const lastThumb = body.lastIndexOf('data-slot="thumb"');
    expect(body.indexOf('data-slot="hiddenInput"')).toBeGreaterThan(lastThumb);
    expect(body.lastIndexOf("</div>")).toBeGreaterThan(body.lastIndexOf('data-slot="hiddenInput"'));
  });

  it("renders ids from $props.id() that differ per root", () => {
    const { body } = render(TwinExample);
    const ids = tags(body, "root").map((tag) => tag.match(/\sid="([^"]+)"/)?.[1]);
    expect(ids).toHaveLength(2);
    expect(ids[0]).toMatch(/^kimak-.+/);
    expect(ids[0]).not.toBe(ids[1]);
  });
});
