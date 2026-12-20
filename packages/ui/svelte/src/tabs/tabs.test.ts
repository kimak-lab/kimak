import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import {
  TabsContent as TabsContentPart,
  TabsList as TabsListPart,
  TabsRoot as TabsRootPart,
  TabsTrigger as TabsTriggerPart,
} from "@kimak/headless-svelte/tabs";
import { expectNoAxeViolations } from "@kimak/test-utils";
import { describe, expect, it, vi } from "vitest";
import BoundExample from "./__fixtures__/bound-example.svelte";
import Example from "./__fixtures__/example.svelte";
import HostExample from "./__fixtures__/host-example.svelte";
import { Tabs, TabsContent, TabsList, TabsRoot, TabsTrigger } from "./index.js";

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
    const { container } = render(Example);
    expect(container.querySelector('[data-scope="tabs"][data-slot="root"]')).toBeInTheDocument();
    expect(screen.getByRole("tablist")).toHaveAttribute("data-slot", "list");
    expect(tab("Account")).toHaveAttribute("data-scope", "tabs");
    expect(tab("Account")).toHaveAttribute("data-slot", "trigger");
    expect(screen.getByRole("tabpanel")).toHaveAttribute("data-slot", "content");
  });

  it("writes no look attributes", () => {
    render(Example);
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
    render(Example, { onValueChange });
    await user.click(tab("Account"));
    await user.keyboard("{ArrowRight}");
    expect(tab("Password")).toHaveFocus();
    expect(tab("Password")).toHaveAttribute("data-state", "active");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Password panel");
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("password");
  });

  it("follows bind:value through the sugar root", async () => {
    const user = userEvent.setup();
    render(BoundExample);
    // The bound variable starts undefined: no tab is selected and a click still writes back.
    expect(screen.getByRole("status")).toHaveTextContent("undefined");
    expect(screen.queryByRole("tabpanel")).toBeNull();
    await user.click(tab("Account"));
    expect(screen.getByRole("status")).toHaveTextContent("account");
    await user.click(screen.getByRole("button", { name: "Password from outside" }));
    expect(tab("Password")).toHaveAttribute("aria-selected", "true");
    expect(tab("Account")).toHaveAttribute("aria-selected", "false");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Password panel");
  });

  it("forwards host attributes and refs to every part", () => {
    const rootRef = vi.fn();
    const triggerRef = vi.fn();
    render(HostExample, { rootRef, triggerRef });
    const root = screen.getByTestId("root");
    expect(root).toHaveClass("tabs");
    expect(root).toHaveAttribute("data-slot", "root");
    expect(rootRef).toHaveBeenCalledWith(root);
    expect(screen.getByRole("tablist")).toHaveClass("list");
    expect(tab("Account")).toHaveClass("trigger");
    expect(triggerRef).toHaveBeenCalledWith(tab("Account"));
    expect(screen.getByRole("tabpanel")).toHaveClass("content");
  });

  it("has no axe violations", async () => {
    const { container } = render(Example);
    await expectNoAxeViolations(container);
  });
});
