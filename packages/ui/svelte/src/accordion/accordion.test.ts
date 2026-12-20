import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import {
  AccordionBody as AccordionBodyPart,
  AccordionHeader as AccordionHeaderPart,
  AccordionItem as AccordionItemPart,
  AccordionRoot as AccordionRootPart,
} from "@kimak/headless-svelte/accordion";
import { expectNoAxeViolations } from "@kimak/test-utils";
import { describe, expect, it, vi } from "vitest";
import AxeExample from "./__fixtures__/axe-example.svelte";
import BodyPropsExample from "./__fixtures__/body-props-example.svelte";
import BoundExample from "./__fixtures__/bound-example.svelte";
import CountExample from "./__fixtures__/count-example.svelte";
import Example from "./__fixtures__/example.svelte";
import HeaderPropsExample from "./__fixtures__/header-props-example.svelte";
import HostExample from "./__fixtures__/host-example.svelte";
import {
  Accordion,
  AccordionBody,
  AccordionContent,
  AccordionHeader,
  AccordionItem,
  AccordionRoot,
  AccordionTrigger,
  useAccordion,
} from "./index.js";

const trigger = (name: string) => screen.getByRole("button", { name });
const slot = (name: string, index = 0) =>
  document.querySelectorAll<HTMLElement>(`[data-scope="accordion"][data-slot="${name}"]`)[index]!;

describe("Accordion sugar", () => {
  it("exposes the headless parts as flat exports and static members", () => {
    expect(AccordionRoot).toBe(AccordionRootPart);
    expect(AccordionItem).toBe(AccordionItemPart);
    expect(AccordionHeader).toBe(AccordionHeaderPart);
    expect(AccordionBody).toBe(AccordionBodyPart);
    expect(typeof useAccordion).toBe("function");
    expect(Accordion.Root).toBe(AccordionRootPart);
    expect(Accordion.Item).toBe(AccordionItemPart);
    expect(Accordion.Header).toBe(AccordionHeaderPart);
    expect(Accordion.Trigger).toBe(AccordionTrigger);
    expect(Accordion.Content).toBe(AccordionContent);
    expect(Accordion.Body).toBe(AccordionBodyPart);
  });

  it("bundles the header and the trigger in AccordionTrigger", () => {
    render(Example);
    expect(slot("header").tagName).toBe("H3");
    expect(slot("header")).toContainElement(trigger("Shipping"));
    expect(trigger("Shipping")).toHaveAttribute("data-scope", "accordion");
    expect(trigger("Shipping")).toHaveAttribute("data-slot", "trigger");
    expect(screen.getAllByRole("heading")).toHaveLength(2);
  });

  it("bundles the content and the body in AccordionContent, and puts the children in the body", () => {
    render(Example, { defaultValue: ["shipping"] });
    const content = screen.getByRole("region", { name: "Shipping" });
    expect(content).toHaveAttribute("data-slot", "content");
    expect(slot("body")).toHaveTextContent("Three to five days.");
    expect(content).toContainElement(slot("body"));
    expect(slot("body").parentElement).toBe(content);
  });

  it("forwards headerProps to the header", () => {
    render(HeaderPropsExample);
    expect(screen.getByRole("heading", { level: 2, name: "A" })).toHaveClass("header");
    expect(screen.queryByRole("heading", { level: 3 })).toBeNull();
  });

  it("forwards bodyProps to the body", () => {
    render(BodyPropsExample);
    expect(document.getElementById("body")).toHaveClass("body");
    expect(document.getElementById("body")).toHaveAttribute("data-slot", "body");
    expect(screen.getByRole("region")).not.toHaveClass("body");
  });

  it("writes no look attributes", () => {
    const { container } = render(Example, { defaultValue: ["shipping"] });
    for (const node of container.querySelectorAll("[data-scope='accordion']")) {
      expect(node).not.toHaveAttribute("data-variant");
      expect(node).not.toHaveAttribute("data-size");
    }
  });

  it("behaves as an accordion", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(Example, { onValueChange });
    expect(screen.queryByText("Three to five days.")).toBeNull();
    await user.click(trigger("Shipping"));
    expect(screen.getByText("Three to five days.")).toBeInTheDocument();
    expect(trigger("Shipping")).toHaveAttribute("aria-expanded", "true");
    await user.click(trigger("Returns"));
    expect(trigger("Returns")).toHaveAttribute("aria-expanded", "true");
    expect(onValueChange.mock.calls).toEqual([[["shipping"]], [["returns"]]]);
    await user.keyboard("{ArrowUp}");
    expect(trigger("Shipping")).toHaveFocus();
  });

  it("follows bind:value through the sugar root", async () => {
    const user = userEvent.setup();
    render(BoundExample);
    // The bound variable starts undefined: nothing is open and a click still writes back.
    expect(screen.getByRole("status")).toHaveTextContent("undefined");
    expect(screen.queryAllByRole("region")).toHaveLength(0);
    await user.click(trigger("Shipping"));
    expect(screen.getByRole("status")).toHaveTextContent("shipping");
    await user.click(screen.getByRole("button", { name: "Returns from outside" }));
    expect(trigger("Returns")).toHaveAttribute("aria-expanded", "true");
    expect(trigger("Shipping")).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByRole("status")).toHaveTextContent("returns");
  });

  it("exposes useAccordion", async () => {
    const user = userEvent.setup();
    render(CountExample);
    expect(screen.getByRole("status")).toHaveTextContent("0");
    await user.click(trigger("A"));
    expect(screen.getByRole("status")).toHaveTextContent("1");
  });

  it("forwards host attributes and refs to every part", () => {
    const rootRef = vi.fn();
    const triggerRef = vi.fn();
    const contentRef = vi.fn();
    const { container } = render(HostExample, { rootRef, triggerRef, contentRef });
    const root = container.querySelector('[data-slot="root"]');
    expect(root).toHaveClass("accordion");
    expect(root).toHaveAttribute("data-testid", "root");
    expect(rootRef).toHaveBeenCalledWith(root);
    expect(slot("item")).toHaveClass("item");
    expect(trigger("A")).toHaveClass("trigger");
    expect(triggerRef).toHaveBeenCalledWith(trigger("A"));
    expect(slot("header")).not.toHaveClass("trigger");
    expect(screen.getByRole("region")).toHaveClass("content");
    expect(contentRef).toHaveBeenCalledWith(screen.getByRole("region"));
  });

  it("has no axe violations open and closed", async () => {
    const { container } = render(AxeExample);
    await expectNoAxeViolations(container);
  });
});
