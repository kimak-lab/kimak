// @vitest-environment node
import { render } from "svelte/server";
import { describe, expect, it } from "vitest";
import Example from "./__fixtures__/example.svelte";

/** The server HTML without the comment markers Svelte writes for hydration. */
const markup = (body: string) => body.replace(/<!--.*?-->/g, "");

describe("Avatar on the server", () => {
  it("puts the image and the fallback in the HTML, because nothing has loaded on the server", () => {
    const body = markup(render(Example, { props: { id: "jane" } }).body);
    expect(body).toMatch(/<img[^>]*src="https:\/\/example\.test\/jane\.png"/);
    expect(body).toMatch(/<img[^>]*\shidden[\s>/=]/);
    expect(body).toContain('alt="Jane Doe"');
    expect(body).toContain(">JD</span>");
    expect(body).toContain('data-state="loading"');
    expect(body).toContain('id="jane"');
    expect(body).toContain('id="jane:image"');
  });

  it("leaves the fallback out of the HTML while a delay is set", () => {
    const body = markup(render(Example, { props: { id: "jane", delayMs: 400 } }).body);
    expect(body).toContain("<img");
    expect(body).not.toContain("JD");
  });

  it("renders only the fallback for an avatar without a src", () => {
    const body = markup(render(Example, { props: { id: "jane", src: null } }).body);
    expect(body).not.toContain("<img");
    expect(body).toContain(">JD</span>");
    expect(body).toContain('data-state="idle"');
  });

  it("generates an id from $props.id() when none is given", () => {
    const body = markup(render(Example).body);
    expect(body).toMatch(
      /data-slot="root"[^>]*\sid="kimak-[^"]+"|\sid="kimak-[^"]+"[^>]*data-slot="root"/,
    );
  });
});
