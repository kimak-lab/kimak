import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  TabsContent as TabsContentPart,
  TabsList as TabsListPart,
  TabsRoot as TabsRootPart,
  TabsTrigger as TabsTriggerPart,
} from "@kimak/headless-react/tabs";
import { expectNoAxeViolations } from "@kimak/test-utils";
import { Tabs, TabsContent, TabsList, TabsRoot, TabsTrigger, type TabsProps } from "./index.js";

function Example(props: Omit<TabsProps, "children">) {
  return (
    <Tabs defaultValue="account" {...props}>
      <TabsList aria-label="Settings">
        <TabsTrigger value="account">Account</TabsTrigger>
        <TabsTrigger value="password">Password</TabsTrigger>
      </TabsList>
      <TabsContent value="account">Account panel</TabsContent>
      <TabsContent value="password">Password panel</TabsContent>
    </Tabs>
  );
}

const tab = (name: string) => screen.getByRole("tab", { name });

describe("Tabs sugar", () => {
  it("exposes the headless parts as flat exports and static members", () => {
    expect(TabsRoot).toBe(TabsRootPart);
    expect(TabsList).toBe(TabsListPart);
    expect(TabsTrigger).toBe(TabsTriggerPart);
    expect(TabsContent).toBe(TabsContentPart);
    expect(Tabs.Root).toBe(TabsRootPart);
    expect(Tabs.List).toBe(TabsListPart);
    expect(Tabs.Trigger).toBe(TabsTriggerPart);
    expect(Tabs.Content).toBe(TabsContentPart);
  });

  it("renders the parts with the tabs anatomy", () => {
    const { container } = render(<Example />);
    expect(container.querySelector('[data-scope="tabs"][data-slot="root"]')).toBeInTheDocument();
    expect(screen.getByRole("tablist")).toHaveAttribute("data-slot", "list");
    expect(tab("Account")).toHaveAttribute("data-scope", "tabs");
    expect(tab("Account")).toHaveAttribute("data-slot", "trigger");
    expect(screen.getByRole("tabpanel")).toHaveAttribute("data-slot", "content");
  });

  it("writes no look attributes", () => {
    render(<Example />);
    for (const node of [
      screen.getByRole("tablist"),
      tab("Account"),
      screen.getByRole("tabpanel"),
    ]) {
      expect(node).not.toHaveAttribute("data-variant");
      expect(node).not.toHaveAttribute("data-size");
    }
  });

  it("behaves as tabs", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Example onValueChange={onValueChange} />);
    await user.click(tab("Account"));
    await user.keyboard("{ArrowRight}");
    expect(tab("Password")).toHaveFocus();
    expect(tab("Password")).toHaveAttribute("data-state", "active");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Password panel");
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("password");
  });

  it("forwards host attributes and refs to every part", () => {
    const rootRef = vi.fn();
    const triggerRef = vi.fn();
    const { container } = render(
      <Tabs defaultValue="account" ref={rootRef} className="tabs" data-testid="root">
        <TabsList aria-label="Settings" className="list">
          <TabsTrigger value="account" ref={triggerRef} className="trigger">
            Account
          </TabsTrigger>
        </TabsList>
        <TabsContent value="account" className="content">
          Panel
        </TabsContent>
      </Tabs>,
    );
    const root = container.querySelector('[data-slot="root"]');
    expect(root).toHaveClass("tabs");
    expect(root).toHaveAttribute("data-testid", "root");
    expect(rootRef).toHaveBeenCalledWith(root);
    expect(screen.getByRole("tablist")).toHaveClass("list");
    expect(tab("Account")).toHaveClass("trigger");
    expect(triggerRef).toHaveBeenCalledWith(tab("Account"));
    expect(screen.getByRole("tabpanel")).toHaveClass("content");
  });

  it("has no axe violations", async () => {
    const { container } = render(<Example />);
    await expectNoAxeViolations(container);
  });
});
