import { expectNoAxeViolations } from "@kimak/test-utils";
import { mount } from "@vue/test-utils";
import { defineComponent, h } from "vue";
import { describe, expect, it } from "vitest";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  cardAttrs,
  cardFooterAttrs,
  cardSizes,
} from "./index.js";

function mountRender(render: () => ReturnType<typeof h>) {
  return mount(defineComponent({ setup: () => render }), { attachTo: document.body });
}

function slot(wrapper: ReturnType<typeof mountRender>, name: string): Element {
  return wrapper.get(`[data-scope='card'][data-slot='${name}']`).element;
}

describe("Card", () => {
  it("renders every part as a div with the card anatomy", () => {
    const wrapper = mountRender(() =>
      h(Card, () => [
        h(CardHeader, () => [
          h(CardTitle, () => "Team"),
          h(CardDescription, () => "Invite people."),
          h(CardAction, () => h("button", { type: "button" }, "Invite")),
        ]),
        h(CardContent, () => "Three members"),
        h(CardFooter, () => "Updated today"),
      ]),
    );
    for (const name of ["root", "header", "title", "description", "action", "content", "footer"]) {
      const part = slot(wrapper, name);
      expect(part.tagName).toBe("DIV");
      expect(part).not.toHaveAttribute("role");
    }
    expect(slot(wrapper, "root")).not.toHaveAttribute("data-size");
    expect(wrapper.find("h1, h2, h3, h4, h5, h6").exists()).toBe(false);
    wrapper.unmount();
  });

  it.each(cardSizes)("writes the %s size as data-size", (size) => {
    const wrapper = mountRender(() => h(Card, { size }));
    expect(slot(wrapper, "root")).toHaveAttribute("data-size", size);
    wrapper.unmount();
  });

  it("forwards host attributes and class", () => {
    const wrapper = mountRender(() =>
      h(Card, { id: "team", title: "Team card", class: "w-80" }, () =>
        h(CardTitle, { class: "text-lg" }, () => "Team"),
      ),
    );
    const root = slot(wrapper, "root");
    expect(root).toHaveAttribute("id", "team");
    expect(root).toHaveAttribute("title", "Team card");
    expect(root).toHaveClass("w-80");
    expect(slot(wrapper, "title")).toHaveClass("text-lg");
    wrapper.unmount();
  });

  it("lets a consumer data-* attribute win", () => {
    const wrapper = mountRender(() =>
      h(Card, { size: "md", "data-size": "sm" }, () =>
        h(CardContent, { "data-slot": "body", "data-testid": "content" }),
      ),
    );
    expect(slot(wrapper, "root")).toHaveAttribute("data-size", "sm");
    expect(wrapper.get("[data-testid='content']").element).toHaveAttribute("data-slot", "body");
    wrapper.unmount();
  });

  it("renders the title as a heading of the chosen level", () => {
    const wrapper = mountRender(() => h(Card, () => h(CardTitle, { as: "h3" }, () => "Team")));
    const heading = slot(wrapper, "title");
    expect(heading.tagName).toBe("H3");
    expect(heading).toHaveTextContent("Team");
    wrapper.unmount();
  });

  it("renders as another element", () => {
    const wrapper = mountRender(() =>
      h(Card, { as: "section", "aria-labelledby": "team-title" }, () =>
        h(CardHeader, () => h(CardTitle, { as: "h2", id: "team-title" }, () => "Team")),
      ),
    );
    const region = slot(wrapper, "root");
    expect(region.tagName).toBe("SECTION");
    expect(region).toHaveAttribute("aria-labelledby", "team-title");
    expect(slot(wrapper, "title").tagName).toBe("H2");
    wrapper.unmount();
  });

  it("has no axe violations", async () => {
    const wrapper = mountRender(() =>
      h("main", [
        h("h1", "Settings"),
        h(Card, () => [
          h(CardHeader, () => [
            h(CardTitle, { as: "h2" }, () => "Team"),
            h(CardDescription, () => "Invite people."),
            h(CardAction, () => h("button", { type: "button" }, "Invite")),
          ]),
          h(CardContent, () => "Three members"),
          h(CardFooter, () => "Updated today"),
        ]),
      ]),
    );
    await expectNoAxeViolations(wrapper.element);
    wrapper.unmount();
  });
});

describe("card helpers", () => {
  it("re-exports the spec look helpers", () => {
    expect(cardAttrs({ size: "sm" })).toEqual({
      "data-scope": "card",
      "data-slot": "root",
      "data-size": "sm",
    });
    expect(cardFooterAttrs()).toEqual({ "data-scope": "card", "data-slot": "footer" });
  });
});
