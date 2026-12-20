import { mount } from "@vue/test-utils";
import userEvent from "@testing-library/user-event";
import {
  TooltipProvider as TooltipProviderPart,
  TooltipRoot,
  TooltipTrigger as TooltipTriggerPart,
} from "@kimak/headless-vue/tooltip";
import { defineComponent, h, nextTick, ref, type Component } from "vue";
import { afterEach, describe, expect, it } from "vitest";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger, useTooltip } from "./index.js";

const Status = defineComponent({
  setup() {
    const getTooltip = useTooltip();
    return () => h("span", { "data-testid": "status" }, getTooltip().open ? "open" : "closed");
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

function button(name: string): HTMLElement {
  const match = Array.from(document.querySelectorAll<HTMLElement>("button")).find(
    (node) => node.textContent?.trim() === name,
  );
  if (!match) throw new Error(`No button named ${name}`);
  return match;
}

const tooltip = () => document.querySelector<HTMLElement>('[role="tooltip"]');
const tooltips = () => Array.from(document.querySelectorAll<HTMLElement>('[role="tooltip"]'));

describe("Tooltip sugar", () => {
  it("exposes each part as a flat export and a namespace member", () => {
    expect(Tooltip.Root).toBe(TooltipRoot);
    expect(Tooltip.Provider).toBe(TooltipProvider);
    expect(Tooltip.Trigger).toBe(TooltipTrigger);
    expect(Tooltip.Content).toBe(TooltipContent);
    expect(TooltipProvider).toBe(TooltipProviderPart);
    expect(TooltipTrigger).toBe(TooltipTriggerPart);
    expect(TooltipRoot).not.toHaveProperty("Trigger");
  });

  it("bundles the portal, the positioner, the content, and an arrow", async () => {
    const user = userEvent.setup();
    const wrapper = render(
      defineComponent({
        setup() {
          return () =>
            h(Tooltip, { openDelay: 0 }, () => [
              h(TooltipTrigger, null, () => "Save"),
              h(TooltipContent, null, () => "Save the document"),
            ]);
        },
      }),
    );
    expect(tooltip()).toBeNull();
    await user.hover(button("Save"));
    await settle();

    const content = tooltip() as HTMLElement;
    expect(wrapper.element.contains(content)).toBe(false);
    expect(content).toHaveTextContent("Save the document");
    expect(content.parentElement).toHaveAttribute("data-slot", "positioner");
    expect(content.parentElement?.parentElement).toBe(document.body);
    expect(content.querySelector('[data-slot="arrow"]')).toHaveAttribute("aria-hidden", "true");
    expect(button("Save")).toHaveAccessibleDescription("Save the document");
  });

  it("leaves the arrow out with showArrow false", async () => {
    const user = userEvent.setup();
    render(
      defineComponent({
        setup() {
          return () =>
            h(Tooltip, { openDelay: 0 }, () => [
              h(TooltipTrigger, null, () => "Save"),
              h(TooltipContent, { showArrow: false }, () => "Save the document"),
            ]);
        },
      }),
    );
    await user.hover(button("Save"));
    await settle();
    expect(tooltip()).not.toBeNull();
    expect(document.querySelector('[data-slot="arrow"]')).toBeNull();
  });

  it("renders into the container option", async () => {
    const user = userEvent.setup();
    const target = document.createElement("div");
    document.body.append(target);
    render(
      defineComponent({
        setup() {
          return () =>
            h(Tooltip, { openDelay: 0 }, () => [
              h(TooltipTrigger, null, () => "Save"),
              h(TooltipContent, { container: target }, () => "Save the document"),
            ]);
        },
      }),
    );
    await user.hover(button("Save"));
    await settle();
    expect(target).toContainElement(tooltip());
  });

  it("forwards host attributes to the content and to the trigger", async () => {
    const user = userEvent.setup();
    render(
      defineComponent({
        setup() {
          return () =>
            h(Tooltip, { openDelay: 0 }, () => [
              h(TooltipTrigger, { class: "trigger", "data-testid": "trigger" }, () => "Save"),
              h(
                TooltipContent,
                { class: "bubble", "data-testid": "bubble", "data-size": "sm" },
                () => "Save the document",
              ),
            ]);
        },
      }),
    );
    const trigger = document.querySelector<HTMLElement>('[data-testid="trigger"]') as HTMLElement;
    await user.hover(trigger);
    await settle();
    const content = document.querySelector<HTMLElement>('[data-testid="bubble"]') as HTMLElement;
    expect(content).toHaveClass("bubble");
    expect(content).toHaveAttribute("data-size", "sm");
    expect(content).toHaveAttribute("role", "tooltip");
    expect(content).toHaveAttribute("data-slot", "content");
    expect(trigger).toHaveClass("trigger");
  });

  it("renders the content as another tag through as", async () => {
    const user = userEvent.setup();
    render(
      defineComponent({
        setup() {
          return () =>
            h(Tooltip, { openDelay: 0 }, () => [
              h(TooltipTrigger, null, () => "Save"),
              h(TooltipContent, { as: "section" }, () => "Save the document"),
            ]);
        },
      }),
    );
    await user.hover(button("Save"));
    await settle();
    expect(tooltip()?.tagName).toBe("SECTION");
    expect(tooltip()?.parentElement?.tagName).toBe("DIV");
  });

  it("keeps the content mounted while closed with forceMount", async () => {
    render(
      defineComponent({
        setup() {
          return () =>
            h(Tooltip, null, () => [
              h(TooltipTrigger, null, () => "Save"),
              h(TooltipContent, { forceMount: true }, () => "Save the document"),
            ]);
        },
      }),
    );
    await settle();
    expect(tooltip()).toHaveAttribute("data-state", "closed");
  });

  it("passes side and align from the root to the content", async () => {
    render(
      defineComponent({
        setup() {
          return () =>
            h(Tooltip, { defaultOpen: true, side: "right", align: "end", sideOffset: 12 }, () => [
              h(TooltipTrigger, null, () => "Save"),
              h(TooltipContent, null, () => "Save the document"),
            ]);
        },
      }),
    );
    await settle();
    expect(tooltip()).toHaveAttribute("data-side", "right");
    expect(tooltip()).toHaveAttribute("data-align", "end");
  });

  it("follows v-model:open", async () => {
    const user = userEvent.setup();
    const open = ref(true);
    render(
      defineComponent({
        setup() {
          return () =>
            h(
              Tooltip,
              {
                open: open.value,
                "onUpdate:open": (next: boolean) => {
                  open.value = next;
                },
              },
              () => [
                h(TooltipTrigger, null, () => "Save"),
                h(TooltipContent, null, () => "Save the document"),
              ],
            );
        },
      }),
    );
    await settle();
    expect(tooltip()).not.toBeNull();
    await user.keyboard("{Escape}");
    await settle();
    expect(open.value).toBe(false);
    expect(tooltip()).toBeNull();
  });

  it("shares one open tooltip per provider", async () => {
    const user = userEvent.setup();
    render(
      defineComponent({
        setup() {
          return () =>
            h(TooltipProvider, { openDelay: 0 }, () => [
              h(Tooltip, null, () => [
                h(TooltipTrigger, null, () => "Bold"),
                h(TooltipContent, null, () => "Bold text"),
              ]),
              h(Tooltip, null, () => [
                h(TooltipTrigger, null, () => "Italic"),
                h(TooltipContent, null, () => "Italic text"),
              ]),
            ]);
        },
      }),
    );
    await user.hover(button("Bold"));
    await settle();
    expect(tooltip()).toHaveTextContent("Bold text");
    await user.hover(button("Italic"));
    await settle();
    expect(tooltips()).toHaveLength(1);
    expect(tooltip()).toHaveTextContent("Italic text");
  });

  it("closes through useTooltip", async () => {
    const user = userEvent.setup();
    render(
      defineComponent({
        setup() {
          return () =>
            h(Tooltip, { defaultOpen: true }, () => [
              h(TooltipTrigger, null, () => "Save"),
              h(TooltipContent, null, () => "Save the document"),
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
    expect(tooltip()).toBeNull();
  });
});
