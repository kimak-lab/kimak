// @vitest-environment node
import { render } from "svelte/server";
import { describe, expect, it } from "vitest";
import Progress from "./progress.svelte";

describe("Progress on the server", () => {
  it("writes the attributes and the variable into the HTML", () => {
    const { body } = render(Progress, {
      props: { value: 42, size: "sm", "aria-label": "Upload" },
    });
    expect(body).toContain('role="progressbar"');
    expect(body).toContain('aria-valuenow="42"');
    expect(body).toContain('aria-valuemax="100"');
    expect(body).toContain('data-state="loading"');
    expect(body).toContain('data-size="sm"');
    expect(body).toContain("--kimak-progress-value: 42%");
    expect(body).toContain('data-slot="indicator"');
  });

  it("leaves the value and the variable out while indeterminate", () => {
    const { body } = render(Progress, { props: { value: null, "aria-label": "Loading" } });
    expect(body).toContain('data-state="indeterminate"');
    expect(body).not.toContain("aria-valuenow");
    expect(body).not.toContain("--kimak-progress-value");
  });

  it("keeps a consumer style string next to the variable", () => {
    const { body } = render(Progress, {
      props: { value: 10, "aria-label": "Upload", style: "width: 10rem" },
    });
    expect(body).toContain("--kimak-progress-value: 10%");
    expect(body).toContain("width: 10rem");
  });
});
