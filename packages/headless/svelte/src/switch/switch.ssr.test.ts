// @vitest-environment node
import { render } from "svelte/server";
import { describe, expect, it } from "vitest";
import FormExample from "./__fixtures__/form-example.svelte";
import TwinExample from "./__fixtures__/twin-example.svelte";

/** The server-rendered hidden input of the first switch in `html`. */
const hiddenInputTag = (html: string) => html.match(/<input[^>]*>/)?.[0] ?? "";

describe("Switch on the server", () => {
  it("writes the checked attribute of the hidden input while defaultChecked", () => {
    const { body } = render(FormExample, { props: { defaultChecked: true } });
    const input = hiddenInputTag(body);
    expect(input).toMatch(/\schecked(\s|=|>|\/)/);
    expect(input).toContain('data-slot="hiddenInput"');
    expect(body).toContain('aria-checked="true"');
  });

  it("writes no checked attribute while off", () => {
    const { body } = render(FormExample);
    expect(hiddenInputTag(body)).not.toMatch(/\schecked(\s|=|>|\/)/);
    expect(body).toContain('aria-checked="false"');
  });

  it("renders ids from $props.id() that differ per root", () => {
    const { body } = render(TwinExample);
    const ids = [
      ...body.matchAll(/role="switch"[^>]*?\sid="([^"]+)"|\sid="([^"]+)"[^>]*role="switch"/g),
    ].map((match) => match[1] ?? match[2]);
    expect(ids).toHaveLength(2);
    expect(ids[0]).toMatch(/^kimak-.+/);
    expect(ids[0]).not.toBe(ids[1]);
  });
});
