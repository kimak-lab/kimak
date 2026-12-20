import { mount } from "@vue/test-utils";
import userEvent from "@testing-library/user-event";
import {
  HoverCardRoot,
  HoverCardTrigger as HoverCardTriggerPart,
} from "@kimak/headless-vue/hover-card";
import { defineComponent, h, nextTick, ref, type Component } from "vue";
import { afterEach, describe, expect, it } from "vitest";
import { HoverCard, HoverCardContent, HoverCardTrigger, useHoverCard } from "./index.js";

const Status = defineComponent({
  setup() {
    const getHoverCard = useHoverCard();
    return () => h("span", { "data-testid": "status" }, getHoverCard().open ? "open" : "closed");
  },
});

let unmount: (() => void) | undefined;

function render(component: Component) {
  const wrapper = mount(component, { attachTo: document.body });
  unmount = () => wrapper.unmount();
  return wrapper;
}

afterEach(() => {
  unmount?.();
  unmount = undefined;
});

/** Lets Vue render what a change caused, including the ids core learns from refs. */
async function settle() {
  await nextTick();
  await nextTick();
}

function link(name: string): HTMLElement {
  const match = Array.from(document.querySelectorAll<HTMLElement>("a")).find(
    (node) => node.textContent?.trim() === name,
  );
  if (!match) throw new Error(`No link named ${name}`);
  return match;
}

const content = () => document.querySelector<HTMLElement>('[data-slot="content"]');

describe("HoverCard sugar", () => {
  it("exposes each part as a flat export and a namespace member", () => {
    expect(HoverCard.Root).toBe(HoverCardRoot);
    expect(HoverCard.Trigger).toBe(HoverCardTrigger);
    expect(HoverCard.Content).toBe(HoverCardContent);
    expect(HoverCardTrigger).toBe(HoverCardTriggerPart);
    expect(HoverCardRoot).not.toHaveProperty("Trigger");
  });

  it("bundles the portal, the positioner, and the content, without an arrow", async () => {
    const user = userEvent.setup();
    const wrapper = render(
      defineComponent({
        setup() {
          return () =>
            h(HoverCard, { openDelay: 0 }, () => [
              h(HoverCardTrigger, { href: "#ada" }, () => "Ada Lovelace"),
              h(HoverCardContent, null, () => "Mathematician"),
            ]);
        },
      }),
    );
    expect(content()).toBeNull();
    await user.hover(link("Ada Lovelace"));
    await settle();

    const card = content() as HTMLElement;
    expect(wrapper.element.contains(card)).toBe(false);
    expect(card).toHaveTextContent("Mathematician");
    expect(card).not.toHaveAttribute("role");
    expect(card.parentElement).toHaveAttribute("data-slot", "positioner");
    expect(card.parentElement?.parentElement).toBe(document.body);
    expect(card.querySelector('[data-slot="arrow"]')).toBeNull();
  });

  it("renders the card in place with portalled false", async () => {
    const user = userEvent.setup();
    const wrapper = render(
      defineComponent({
        setup() {
          return () =>
            h(HoverCard, { openDelay: 0 }, () => [
              h(HoverCardTrigger, { href: "#ada" }, () => "Ada Lovelace"),
              h(HoverCardContent, { portalled: false }, () => h("a", { href: "#notes" }, "Notes")),
            ]);
        },
      }),
    );
    await user.hover(link("Ada Lovelace"));
    await settle();

    const card = content() as HTMLElement;
    expect(wrapper.element.contains(card)).toBe(true);
    expect(card.parentElement).toHaveAttribute("data-slot", "positioner");
    expect(card.parentElement?.previousElementSibling).toBe(link("Ada Lovelace"));

    // The card follows the trigger in the document, so Tab goes into it and keeps it open.
    await user.tab();
    expect(link("Ada Lovelace")).toHaveFocus();
    await user.tab();
    expect(link("Notes")).toHaveFocus();
    expect(content()).not.toBeNull();
  });

  it("renders an arrow with showArrow", async () => {
    const user = userEvent.setup();
    render(
      defineComponent({
        setup() {
          return () =>
            h(HoverCard, { openDelay: 0 }, () => [
              h(HoverCardTrigger, { href: "#ada" }, () => "Ada Lovelace"),
              h(HoverCardContent, { showArrow: true }, () => "Mathematician"),
            ]);
        },
      }),
    );
    await user.hover(link("Ada Lovelace"));
    await settle();
    expect((content() as HTMLElement).querySelector('[data-slot="arrow"]')).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("renders into the container option", async () => {
    const user = userEvent.setup();
    const target = document.createElement("div");
    document.body.append(target);
    render(
      defineComponent({
        setup() {
          return () =>
            h(HoverCard, { openDelay: 0 }, () => [
              h(HoverCardTrigger, { href: "#ada" }, () => "Ada Lovelace"),
              h(HoverCardContent, { container: target }, () => "Mathematician"),
            ]);
        },
      }),
    );
    await user.hover(link("Ada Lovelace"));
    await settle();
    expect(target).toContainElement(content());
    target.remove();
  });

  it("forwards host attributes to the content and to the trigger", async () => {
    const user = userEvent.setup();
    render(
      defineComponent({
        setup() {
          return () =>
            h(HoverCard, { openDelay: 0 }, () => [
              h(
                HoverCardTrigger,
                { href: "#ada", class: "trigger", "data-testid": "trigger" },
                () => "Ada Lovelace",
              ),
              h(
                HoverCardContent,
                { class: "card", "data-testid": "card", "data-size": "sm" },
                () => "Mathematician",
              ),
            ]);
        },
      }),
    );
    const trigger = document.querySelector<HTMLElement>('[data-testid="trigger"]') as HTMLElement;
    await user.hover(trigger);
    await settle();
    const card = document.querySelector<HTMLElement>('[data-testid="card"]') as HTMLElement;
    expect(card).toHaveClass("card");
    expect(card).toHaveAttribute("data-size", "sm");
    expect(card).toHaveAttribute("data-slot", "content");
    expect(card).toHaveAttribute("data-scope", "hover-card");
    expect(trigger).toHaveClass("trigger");
    expect(trigger).toHaveAttribute("href", "#ada");
  });

  it("renders the content as another tag through as", async () => {
    const user = userEvent.setup();
    render(
      defineComponent({
        setup() {
          return () =>
            h(HoverCard, { openDelay: 0 }, () => [
              h(HoverCardTrigger, { href: "#ada" }, () => "Ada Lovelace"),
              h(HoverCardContent, { as: "section" }, () => "Mathematician"),
            ]);
        },
      }),
    );
    await user.hover(link("Ada Lovelace"));
    await settle();
    expect(content()?.tagName).toBe("SECTION");
    expect(content()?.parentElement?.tagName).toBe("DIV");
  });

  it("keeps the content mounted while closed with forceMount", async () => {
    render(
      defineComponent({
        setup() {
          return () =>
            h(HoverCard, null, () => [
              h(HoverCardTrigger, { href: "#ada" }, () => "Ada Lovelace"),
              h(HoverCardContent, { forceMount: true }, () => "Mathematician"),
            ]);
        },
      }),
    );
    await settle();
    expect(content()).toHaveAttribute("data-state", "closed");
  });

  it("passes side, align, and sideOffset from the root to the content", async () => {
    render(
      defineComponent({
        setup() {
          return () =>
            h(HoverCard, { defaultOpen: true, side: "right", align: "end", sideOffset: 12 }, () => [
              h(HoverCardTrigger, { href: "#ada" }, () => "Ada Lovelace"),
              h(HoverCardContent, null, () => "Mathematician"),
            ]);
        },
      }),
    );
    await settle();
    expect(content()).toHaveAttribute("data-side", "right");
    expect(content()).toHaveAttribute("data-align", "end");
  });

  it("follows v-model:open", async () => {
    const user = userEvent.setup();
    const open = ref(true);
    render(
      defineComponent({
        setup() {
          return () =>
            h(
              HoverCard,
              {
                open: open.value,
                "onUpdate:open": (next: boolean) => {
                  open.value = next;
                },
              },
              () => [
                h(HoverCardTrigger, { href: "#ada" }, () => "Ada Lovelace"),
                h(HoverCardContent, null, () => "Mathematician"),
              ],
            );
        },
      }),
    );
    await settle();
    expect(content()).not.toBeNull();
    await user.keyboard("{Escape}");
    await settle();
    expect(open.value).toBe(false);
    expect(content()).toBeNull();
  });

  it("closes through useHoverCard state on Escape", async () => {
    const user = userEvent.setup();
    render(
      defineComponent({
        setup() {
          return () =>
            h(HoverCard, { defaultOpen: true }, () => [
              h(HoverCardTrigger, { href: "#ada" }, () => "Ada Lovelace"),
              h(HoverCardContent, null, () => "Mathematician"),
              h(Status),
            ]);
        },
      }),
    );
    await settle();
    const status = () => document.querySelector('[data-testid="status"]');
    expect(status()).toHaveTextContent("open");
    await user.keyboard("{Escape}");
    await settle();
    expect(status()).toHaveTextContent("closed");
    expect(content()).toBeNull();
  });
});
