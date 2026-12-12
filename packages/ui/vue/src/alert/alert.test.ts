import { expectNoAxeViolations } from "@kimak/test-utils";
import { mount } from "@vue/test-utils";
import { defineComponent, h } from "vue";
import { describe, expect, it } from "vitest";
import {
  Alert,
  AlertDescription,
  AlertIcon,
  AlertTitle,
  alertAttrs,
  alertRoles,
  alertVariants,
} from "./index.js";

function mountRender(render: () => ReturnType<typeof h>) {
  return mount(defineComponent({ setup: () => render }), { attachTo: document.body });
}

function slot(wrapper: ReturnType<typeof mountRender>, name: string): Element {
  return wrapper.get(`[data-scope='alert'][data-slot='${name}']`).element;
}

describe("Alert", () => {
  it("renders every part as a div with the alert anatomy", () => {
    const wrapper = mountRender(() =>
      h(Alert, () => [
        h(AlertIcon, () => h("svg")),
        h(AlertTitle, () => "Heads up"),
        h(AlertDescription, () => "You can add people later."),
      ]),
    );
    for (const name of ["root", "icon", "title", "description"]) {
      expect(slot(wrapper, name).tagName).toBe("DIV");
    }
    expect(slot(wrapper, "root")).not.toHaveAttribute("data-variant");
    wrapper.unmount();
  });

  it("has no role by default", () => {
    const wrapper = mountRender(() => h(Alert, () => "Saved drafts are kept for 30 days."));
    expect(slot(wrapper, "root")).not.toHaveAttribute("role");
    wrapper.unmount();
  });

  it.each(alertRoles)("takes the %s role", (role) => {
    const wrapper = mountRender(() => h(Alert, { role }, () => "Changes saved."));
    expect(slot(wrapper, "root")).toHaveAttribute("role", role);
    wrapper.unmount();
  });

  it.each(alertVariants)("writes the %s variant as data-variant", (variant) => {
    const wrapper = mountRender(() => h(Alert, { variant }));
    expect(slot(wrapper, "root")).toHaveAttribute("data-variant", variant);
    wrapper.unmount();
  });

  it("hides the icon from assistive technology", () => {
    const wrapper = mountRender(() => h(AlertIcon, () => h("svg")));
    expect(slot(wrapper, "icon")).toHaveAttribute("aria-hidden", "true");
    wrapper.unmount();
  });

  it("forwards host attributes and class", () => {
    const wrapper = mountRender(() =>
      h(Alert, { id: "notice", title: "Notice", class: "mb-4" }, () =>
        h(AlertTitle, { class: "uppercase" }, () => "Heads up"),
      ),
    );
    const root = slot(wrapper, "root");
    expect(root).toHaveAttribute("id", "notice");
    expect(root).toHaveAttribute("title", "Notice");
    expect(root).toHaveClass("mb-4");
    expect(slot(wrapper, "title")).toHaveClass("uppercase");
    wrapper.unmount();
  });

  it("lets a consumer data-* attribute win", () => {
    const wrapper = mountRender(() =>
      h(Alert, { variant: "default", "data-variant": "destructive" }),
    );
    expect(slot(wrapper, "root")).toHaveAttribute("data-variant", "destructive");
    wrapper.unmount();
  });

  it("renders as another element", () => {
    const wrapper = mountRender(() =>
      h(Alert, { as: "section", "aria-labelledby": "notice-title" }, () =>
        h(AlertTitle, { as: "h2", id: "notice-title" }, () => "Heads up"),
      ),
    );
    expect(slot(wrapper, "root").tagName).toBe("SECTION");
    expect(slot(wrapper, "title").tagName).toBe("H2");
    wrapper.unmount();
  });

  it("has no axe violations", async () => {
    const wrapper = mountRender(() =>
      h("div", [
        h(Alert, () => [
          h(AlertIcon, () => h("svg")),
          h(AlertTitle, () => "Heads up"),
          h(AlertDescription, () => "You can add people later."),
        ]),
        h(Alert, { variant: "destructive", role: "alert" }, () => [
          h(AlertTitle, () => "Payment failed"),
          h(AlertDescription, () => [
            "Check your card details. ",
            h("a", { href: "/billing" }, "Open billing"),
          ]),
        ]),
        h(Alert, { role: "status" }, () => "Changes saved."),
      ]),
    );
    await expectNoAxeViolations(wrapper.element);
    wrapper.unmount();
  });
});

describe("alert helpers", () => {
  it("re-exports the spec look helpers", () => {
    expect(alertAttrs({ variant: "destructive" })).toEqual({
      "data-scope": "alert",
      "data-slot": "root",
      "data-variant": "destructive",
    });
    expect(alertRoles).toEqual(["alert", "status"]);
  });
});
