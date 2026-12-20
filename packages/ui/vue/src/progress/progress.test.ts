import { expectNoAxeViolations } from "@kimak/test-utils";
import { mount } from "@vue/test-utils";
import { createSSRApp, defineComponent, h } from "vue";
import { renderToString } from "vue/server-renderer";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Progress, progressAttrs, progressSizes } from "./index.js";

let unmount: (() => void) | undefined;

/** Mounts a render function, like a template, and returns the wrapper. */
function render(tree: () => ReturnType<typeof h> | ReturnType<typeof h>[]) {
  const wrapper = mount(defineComponent({ setup: () => tree }), { attachTo: document.body });
  unmount = () => wrapper.unmount();
  return wrapper;
}

afterEach(() => {
  unmount?.();
  unmount = undefined;
  vi.restoreAllMocks();
});

const bar = () => document.querySelector<HTMLElement>('[role="progressbar"]') as HTMLElement;
const variable = (element: HTMLElement) => element.style.getPropertyValue("--kimak-progress-value");

describe("Progress", () => {
  it("renders a progressbar div with the root anatomy and the indicator inside", () => {
    render(() => h(Progress, { value: 42, "aria-label": "Upload" }));
    expect(bar()).toHaveAccessibleName("Upload");
    expect(bar().tagName).toBe("DIV");
    expect(bar()).toHaveAttribute("data-scope", "progress");
    expect(bar()).toHaveAttribute("data-slot", "root");
    expect(bar().children).toHaveLength(1);
    const indicator = bar().firstElementChild as HTMLElement;
    expect(indicator.tagName).toBe("DIV");
    expect(indicator).toHaveAttribute("data-scope", "progress");
    expect(indicator).toHaveAttribute("data-slot", "indicator");
    expect(indicator).toBeEmptyDOMElement();
  });

  it("writes the value, the state, and the variable while loading", () => {
    render(() => h(Progress, { value: 42, "aria-label": "Upload" }));
    expect(bar()).toHaveAttribute("aria-valuemin", "0");
    expect(bar()).toHaveAttribute("aria-valuemax", "100");
    expect(bar()).toHaveAttribute("aria-valuenow", "42");
    expect(bar()).toHaveAttribute("data-state", "loading");
    expect(bar()).toHaveAttribute("data-value", "42");
    expect(bar()).toHaveAttribute("data-max", "100");
    expect(variable(bar())).toBe("42%");
  });

  it("is complete at max", () => {
    render(() => h(Progress, { value: 100, "aria-label": "Upload" }));
    expect(bar()).toHaveAttribute("data-state", "complete");
    expect(bar()).toHaveAttribute("aria-valuenow", "100");
    expect(variable(bar())).toBe("100%");
  });

  it.each([
    ["without a value", {}],
    ["with null", { value: null }],
  ])("is indeterminate %s", (_name, props) => {
    render(() => h(Progress, { ...props, "aria-label": "Loading" }));
    expect(bar()).toHaveAttribute("data-state", "indeterminate");
    expect(bar()).toHaveAttribute("aria-valuemax", "100");
    expect(bar()).not.toHaveAttribute("aria-valuenow");
    expect(bar()).not.toHaveAttribute("data-value");
    expect(variable(bar())).toBe("");
  });

  it("clamps a value outside the range", async () => {
    const wrapper = mount(Progress, {
      props: { value: 250, "aria-label": "Upload" },
      attachTo: document.body,
    });
    unmount = () => wrapper.unmount();
    expect(bar()).toHaveAttribute("aria-valuenow", "100");
    await wrapper.setProps({ value: -4 });
    expect(bar()).toHaveAttribute("aria-valuenow", "0");
    expect(bar()).toHaveAttribute("data-state", "loading");
    expect(variable(bar())).toBe("0%");
  });

  it("measures the value against max", () => {
    render(() => h(Progress, { value: 3, max: 4, "aria-label": "Steps" }));
    expect(bar()).toHaveAttribute("aria-valuemax", "4");
    expect(bar()).toHaveAttribute("aria-valuenow", "3");
    expect(bar()).toHaveAttribute("data-max", "4");
    expect(variable(bar())).toBe("75%");
  });

  it("falls back to indeterminate on invalid input", async () => {
    const wrapper = mount(Progress, {
      props: { value: 5, max: 0, "aria-label": "Upload" },
      attachTo: document.body,
    });
    unmount = () => wrapper.unmount();
    expect(bar()).toHaveAttribute("data-state", "indeterminate");
    await wrapper.setProps({ value: Number.NaN, max: undefined });
    expect(bar()).toHaveAttribute("data-state", "indeterminate");
    expect(bar()).not.toHaveAttribute("aria-valuenow");
  });

  it("follows a value that changes", async () => {
    const wrapper = mount(Progress, {
      props: { value: null, "aria-label": "Upload" },
      attachTo: document.body,
    });
    unmount = () => wrapper.unmount();
    expect(bar()).toHaveAttribute("data-state", "indeterminate");
    await wrapper.setProps({ value: 60 });
    expect(bar()).toHaveAttribute("data-state", "loading");
    expect(variable(bar())).toBe("60%");
    await wrapper.setProps({ value: null });
    expect(bar()).toHaveAttribute("data-state", "indeterminate");
    expect(variable(bar())).toBe("");
  });

  it.each(progressSizes)("writes the %s size as data-size", (size) => {
    render(() => h(Progress, { value: 1, size, "aria-label": "Upload" }));
    expect(bar()).toHaveAttribute("data-size", size);
  });

  it("writes no data-size when size is omitted", () => {
    render(() => h(Progress, { value: 1, "aria-label": "Upload" }));
    expect(bar()).not.toHaveAttribute("data-size");
  });

  it("forwards host attributes and class, and keeps aria-valuetext for the consumer", () => {
    render(() =>
      h(Progress, {
        value: 2,
        max: 5,
        "aria-label": "Upload",
        "aria-valuetext": "Step 2 of 5",
        id: "steps",
        title: "Steps",
        class: "my-4",
        style: { width: "10rem" },
      }),
    );
    expect(bar()).toHaveAttribute("id", "steps");
    expect(bar()).toHaveAttribute("title", "Steps");
    expect(bar()).toHaveClass("my-4");
    expect(bar()).toHaveAttribute("aria-valuetext", "Step 2 of 5");
    expect(bar().style.width).toBe("10rem");
    expect(variable(bar())).toBe("40%");
  });

  it("keeps the variable next to a consumer style string", () => {
    render(() => h(Progress, { value: 25, "aria-label": "Upload", style: "width: 10rem" }));
    expect(bar().style.width).toBe("10rem");
    expect(variable(bar())).toBe("25%");
  });

  it("keeps the variable next to a consumer style array", () => {
    render(() =>
      h(Progress, {
        value: 25,
        "aria-label": "Upload",
        style: [{ width: "10rem" }, "height: 1rem"],
      }),
    );
    expect(bar().style.width).toBe("10rem");
    expect(bar().style.height).toBe("1rem");
    expect(variable(bar())).toBe("25%");
  });

  it("names the bar with aria-labelledby", () => {
    render(() =>
      h("div", [
        h("span", { id: "label" }, "Syncing"),
        h(Progress, { value: 10, "aria-labelledby": "label" }),
      ]),
    );
    expect(bar()).toHaveAccessibleName("Syncing");
  });

  it("lets a consumer attribute win", () => {
    render(() =>
      h(Progress, {
        value: 10,
        "aria-label": "Upload",
        "data-state": "custom",
        "data-size": "sm",
      }),
    );
    expect(bar()).toHaveAttribute("data-state", "custom");
    expect(bar()).toHaveAttribute("data-size", "sm");
  });

  it("renders as another element and keeps the indicator", () => {
    render(() => h(Progress, { value: 10, "aria-label": "Upload", as: "section" }));
    expect(bar().tagName).toBe("SECTION");
    expect(bar()).toHaveAttribute("data-scope", "progress");
    expect(bar().firstElementChild).toHaveAttribute("data-slot", "indicator");
  });

  it("renders no slot content", () => {
    render(() => h(Progress, { value: 10, "aria-label": "Upload" }, () => "ignored"));
    expect(bar().children).toHaveLength(1);
    expect(bar()).not.toHaveTextContent("ignored");
  });

  it("has no axe violations with a label", async () => {
    const wrapper = render(() =>
      h("div", [
        h(Progress, { value: 42, "aria-label": "Upload" }),
        h(Progress, { "aria-label": "Loading" }),
        h(Progress, { value: 100, max: 100, size: "sm", "aria-label": "Done" }),
        h("span", { id: "label" }, "Syncing"),
        h(Progress, {
          value: 3,
          max: 10,
          "aria-labelledby": "label",
          "aria-valuetext": "3 of 10 files",
        }),
      ]),
    );
    await expectNoAxeViolations(wrapper.element as HTMLElement);
  });

  describe("server rendering", () => {
    it("writes the attributes and the variable into the HTML", async () => {
      const html = await renderToString(
        createSSRApp(Progress, { value: 42, size: "sm", "aria-label": "Upload" }),
      );
      expect(html).toContain('role="progressbar"');
      expect(html).toContain('aria-valuenow="42"');
      expect(html).toContain('aria-valuemax="100"');
      expect(html).toContain('data-state="loading"');
      expect(html).toContain('data-size="sm"');
      expect(html).toContain("--kimak-progress-value:42%");
      expect(html).toContain('data-slot="indicator"');
    });

    it("leaves the value and the variable out while indeterminate", async () => {
      const html = await renderToString(createSSRApp(Progress, { "aria-label": "Loading" }));
      expect(html).toContain('data-state="indeterminate"');
      expect(html).not.toContain("aria-valuenow");
      expect(html).not.toContain("--kimak-progress-value");
    });

    it("keeps a consumer style string next to the variable", async () => {
      const html = await renderToString(
        createSSRApp(Progress, { value: 10, "aria-label": "Upload", style: "width: 10rem" }),
      );
      expect(html).toContain("--kimak-progress-value:10%");
      expect(html).toContain("width:10rem");
    });

    it("hydrates without a warning", async () => {
      const props = { value: 42, "aria-label": "Upload" };
      const container = document.createElement("div");
      container.innerHTML = await renderToString(createSSRApp(Progress, props));
      document.body.append(container);
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      const error = vi.spyOn(console, "error").mockImplementation(() => {});
      const app = createSSRApp(Progress, props);
      app.mount(container);
      unmount = () => app.unmount();
      expect(warn).not.toHaveBeenCalled();
      expect(error).not.toHaveBeenCalled();
      expect(variable(bar())).toBe("42%");
    });
  });
});

describe("progress helpers", () => {
  it("re-exports the spec attrs helper", () => {
    expect(progressAttrs({ value: 42 })).toMatchObject({
      role: "progressbar",
      "aria-valuenow": 42,
      "data-state": "loading",
      style: { "--kimak-progress-value": "42%" },
    });
  });
});
