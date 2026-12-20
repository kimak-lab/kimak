import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  AccordionBody as AccordionBodyPart,
  AccordionHeader as AccordionHeaderPart,
  AccordionItem as AccordionItemPart,
  AccordionRoot as AccordionRootPart,
} from "@kimak/headless-react/accordion";
import { expectNoAxeViolations } from "@kimak/test-utils";
import {
  Accordion,
  AccordionBody,
  AccordionContent,
  AccordionHeader,
  AccordionItem,
  AccordionRoot,
  AccordionTrigger,
  useAccordion,
  type AccordionProps,
} from "./index.js";

function Example(props: Omit<AccordionProps, "children">) {
  return (
    <Accordion {...props}>
      <AccordionItem value="shipping">
        <AccordionTrigger>Shipping</AccordionTrigger>
        <AccordionContent>Three to five days.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="returns">
        <AccordionTrigger>Returns</AccordionTrigger>
        <AccordionContent>Within 30 days.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

const trigger = (name: string) => screen.getByRole("button", { name });
const slot = (name: string, index = 0) =>
  document.querySelectorAll<HTMLElement>(`[data-scope="accordion"][data-slot="${name}"]`)[index]!;

describe("Accordion sugar", () => {
  it("exposes the headless parts as flat exports and static members", () => {
    expect(AccordionRoot).toBe(AccordionRootPart);
    expect(AccordionItem).toBe(AccordionItemPart);
    expect(AccordionHeader).toBe(AccordionHeaderPart);
    expect(AccordionBody).toBe(AccordionBodyPart);
    expect(Accordion.Root).toBe(AccordionRootPart);
    expect(Accordion.Item).toBe(AccordionItemPart);
    expect(Accordion.Header).toBe(AccordionHeaderPart);
    expect(Accordion.Trigger).toBe(AccordionTrigger);
    expect(Accordion.Content).toBe(AccordionContent);
    expect(Accordion.Body).toBe(AccordionBodyPart);
  });

  it("bundles the header and the trigger in AccordionTrigger", () => {
    render(<Example />);
    expect(slot("header").tagName).toBe("H3");
    expect(slot("header")).toContainElement(trigger("Shipping"));
    expect(trigger("Shipping")).toHaveAttribute("data-scope", "accordion");
    expect(trigger("Shipping")).toHaveAttribute("data-slot", "trigger");
    expect(screen.getAllByRole("heading")).toHaveLength(2);
  });

  it("bundles the content and the body in AccordionContent, and puts the children in the body", () => {
    render(<Example defaultValue={["shipping"]} />);
    const content = screen.getByRole("region", { name: "Shipping" });
    expect(content).toHaveAttribute("data-slot", "content");
    expect(slot("body")).toHaveTextContent("Three to five days.");
    expect(content).toContainElement(slot("body"));
    expect(slot("body").parentElement).toBe(content);
  });

  it("forwards headerProps to the header", () => {
    render(
      <Accordion>
        <AccordionItem value="a">
          <AccordionTrigger headerProps={{ render: <h2 />, className: "header" }}>
            A
          </AccordionTrigger>
          <AccordionContent>Panel</AccordionContent>
        </AccordionItem>
      </Accordion>,
    );
    expect(screen.getByRole("heading", { level: 2, name: "A" })).toHaveClass("header");
    expect(screen.queryByRole("heading", { level: 3 })).toBeNull();
  });

  it("forwards bodyProps to the body", () => {
    render(
      <Accordion defaultValue={["a"]}>
        <AccordionItem value="a">
          <AccordionTrigger>A</AccordionTrigger>
          <AccordionContent bodyProps={{ className: "body", id: "body" }}>Panel</AccordionContent>
        </AccordionItem>
      </Accordion>,
    );
    expect(document.getElementById("body")).toHaveClass("body");
    expect(document.getElementById("body")).toHaveAttribute("data-slot", "body");
    expect(screen.getByRole("region")).not.toHaveClass("body");
  });

  it("writes no look attributes", () => {
    const { container } = render(<Example defaultValue={["shipping"]} />);
    for (const node of container.querySelectorAll("[data-scope='accordion']")) {
      expect(node).not.toHaveAttribute("data-variant");
      expect(node).not.toHaveAttribute("data-size");
    }
  });

  it("behaves as an accordion", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Example onValueChange={onValueChange} />);
    expect(screen.queryByText("Three to five days.")).toBeNull();
    await user.click(trigger("Shipping"));
    expect(screen.getByText("Three to five days.")).toBeInTheDocument();
    expect(trigger("Shipping")).toHaveAttribute("aria-expanded", "true");
    await user.click(trigger("Returns"));
    expect(screen.queryByText("Three to five days.")).toBeNull();
    expect(onValueChange.mock.calls).toEqual([[["shipping"]], [["returns"]]]);
    await user.keyboard("{ArrowUp}");
    expect(trigger("Shipping")).toHaveFocus();
  });

  it("exposes useAccordion", async () => {
    const user = userEvent.setup();
    function Count() {
      return <span data-testid="count">{useAccordion().value.length}</span>;
    }
    render(
      <Accordion multiple>
        <AccordionItem value="a">
          <AccordionTrigger>A</AccordionTrigger>
          <AccordionContent>Panel</AccordionContent>
        </AccordionItem>
        <Count />
      </Accordion>,
    );
    expect(screen.getByTestId("count")).toHaveTextContent("0");
    await user.click(trigger("A"));
    expect(screen.getByTestId("count")).toHaveTextContent("1");
  });

  it("forwards host attributes and refs to every part", () => {
    const rootRef = vi.fn();
    const triggerRef = vi.fn();
    const contentRef = vi.fn();
    const { container } = render(
      <Accordion defaultValue={["a"]} ref={rootRef} className="accordion" data-testid="root">
        <AccordionItem value="a" className="item">
          <AccordionTrigger ref={triggerRef} className="trigger">
            A
          </AccordionTrigger>
          <AccordionContent ref={contentRef} className="content">
            Panel
          </AccordionContent>
        </AccordionItem>
      </Accordion>,
    );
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
    const { container } = render(
      <>
        <Example />
        <Example multiple defaultValue={["shipping", "returns"]} />
      </>,
    );
    await expectNoAxeViolations(container);
  });
});
