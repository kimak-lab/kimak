import {
  dropdownMenuVariant,
  type DropdownMenuService,
  type DropdownMenuVariant,
} from "@kimak/core";
import { createAnatomy, dropdownMenuAnatomy, dropdownMenuSpec } from "@kimak/spec";
import { expectNoAxeViolations, press, type PressTarget } from "@kimak/test-utils";
import { fireEvent, render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { flushSync, tick } from "svelte";
import { afterEach, describe, expect, it, vi, type Mock } from "vitest";
import ContainerExample from "./__fixtures__/container-example.svelte";
import ControlledExample from "./__fixtures__/controlled-example.svelte";
import CounterExample from "./__fixtures__/counter-example.svelte";
import DelegationExample from "./__fixtures__/delegation-example.svelte";
import DialogExample from "./__fixtures__/dialog-example.svelte";
import DirectionExample from "./__fixtures__/direction-example.svelte";
import DisabledTriggerExample from "./__fixtures__/disabled-trigger-example.svelte";
import EffectExample from "./__fixtures__/effect-example.svelte";
import Example from "./__fixtures__/example.svelte";
import { stubExitAnimation } from "./__fixtures__/exit-animation.js";
import FullExample from "./__fixtures__/full-example.svelte";
import HostExample from "./__fixtures__/host-example.svelte";
import ItemIdExample from "./__fixtures__/item-id-example.svelte";
import KeptOpenExample from "./__fixtures__/kept-open-example.svelte";
import LinkItemExample from "./__fixtures__/link-item-example.svelte";
import LinkTriggerExample from "./__fixtures__/link-trigger-example.svelte";
import Misplaced from "./__fixtures__/misplaced.svelte";
import Orphan from "./__fixtures__/orphan.svelte";
import RefreshExample from "./__fixtures__/refresh-example.svelte";
import ServiceExample from "./__fixtures__/service-example.svelte";
import StatusExample from "./__fixtures__/status-example.svelte";
import TwinExample from "./__fixtures__/twin-example.svelte";
import UnsetBoundExample from "./__fixtures__/unset-bound-example.svelte";
import VariantExample from "./__fixtures__/variant-example.svelte";
import VariantProbeExample from "./__fixtures__/variant-probe-example.svelte";
import {
  DropdownMenu,
  DropdownMenuArrow,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuItemIndicator,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuPositioner,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuRoot,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubPositioner,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "./index.js";

// While the menu is modal the trigger is hidden from the accessibility tree, so it is found by
// its slot and its text, not by role.
const trigger = () => screen.getByText("Actions", { selector: '[data-slot="trigger"]' });
const menu = () => screen.queryByRole("menu", { name: "Actions" });
const item = (name: string) => screen.getByRole("menuitem", { name });
/** Wraps a programmatic focus, or the next Tab reads stale `tabindex` attributes. */
const focusTrigger = () => flushSync(() => trigger().focus());
// Hidden from the accessibility tree while a modal menu is open, like the trigger.
const status = () => screen.getByRole("status", { hidden: true });

/**
 * Lets Svelte flush what a change caused. The ids core learns from refs arrive one update after
 * the part mounts, and `trackDropdownMenu` starts a tick after the positioner does.
 */
async function settle() {
  for (let round = 0; round < 3; round += 1) {
    await tick();
    await Promise.resolve();
  }
}

describe("DropdownMenu", () => {
  afterEach(() => {
    delete (Element.prototype as Partial<Element>).getAnimations;
  });

  it("exposes each part as a flat export and a namespace member", () => {
    expect(DropdownMenu).toEqual({
      Root: DropdownMenuRoot,
      Trigger: DropdownMenuTrigger,
      Portal: DropdownMenuPortal,
      Positioner: DropdownMenuPositioner,
      Content: DropdownMenuContent,
      Arrow: DropdownMenuArrow,
      Item: DropdownMenuItem,
      CheckboxItem: DropdownMenuCheckboxItem,
      RadioGroup: DropdownMenuRadioGroup,
      RadioItem: DropdownMenuRadioItem,
      ItemIndicator: DropdownMenuItemIndicator,
      Group: DropdownMenuGroup,
      Label: DropdownMenuLabel,
      Separator: DropdownMenuSeparator,
      Shortcut: DropdownMenuShortcut,
      Sub: DropdownMenuSub,
      SubTrigger: DropdownMenuSubTrigger,
      SubPositioner: DropdownMenuSubPositioner,
      SubContent: DropdownMenuSubContent,
    });
  });

  it.each([
    "DropdownMenuTrigger",
    "DropdownMenuPositioner",
    "DropdownMenuContent",
    "DropdownMenuArrow",
    "DropdownMenuItem",
    "DropdownMenuCheckboxItem",
    "DropdownMenuRadioGroup",
    "DropdownMenuGroup",
    "DropdownMenuLabel",
    "DropdownMenuSeparator",
    "DropdownMenuSub",
  ])("throws when %s is used outside its root", (part) => {
    expect(() => render(Orphan, { part })).toThrow(
      "[kimak] DropdownMenu parts must be wrapped in DropdownMenuRoot",
    );
  });

  it("throws when a part is used outside the part it needs", () => {
    expect(() => render(Misplaced, { part: "sub-trigger" })).toThrow(
      "[kimak] DropdownMenuSubTrigger must be wrapped in DropdownMenuSub",
    );
    expect(() => render(Misplaced, { part: "radio-item" })).toThrow(
      "[kimak] DropdownMenuRadioItem must be wrapped in DropdownMenuRadioGroup",
    );
    expect(() => render(Misplaced, { part: "item-indicator" })).toThrow(
      "[kimak] DropdownMenuItemIndicator must be wrapped in DropdownMenuCheckboxItem or DropdownMenuRadioItem",
    );
  });

  it("does not mount the menu while closed", () => {
    render(Example);
    expect(trigger()).toHaveAttribute("data-scope", "dropdown-menu");
    expect(trigger()).toHaveAttribute("data-slot", "trigger");
    expect(trigger()).toHaveAttribute("data-state", "closed");
    expect(trigger()).toHaveAttribute("aria-haspopup", "menu");
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
    expect(trigger()).toHaveAttribute("type", "button");
    expect(trigger()).not.toHaveAttribute("aria-controls");
    expect(screen.queryByRole("menu")).toBeNull();
    expect(document.querySelector('[data-slot="positioner"]')).toBeNull();
  });

  it("opens on click, wires aria, and portals the menu into the body", async () => {
    const user = userEvent.setup();
    const { container } = render(Example);
    await user.click(trigger());
    await settle();

    const content = screen.getByRole("menu", { name: "Actions" });
    expect(content).toHaveAttribute("data-state", "open");
    expect(content).toHaveAttribute("data-side", "bottom");
    expect(content).toHaveAttribute("data-align", "start");
    expect(content).toHaveAttribute("aria-orientation", "vertical");
    expect(content).toHaveAttribute("tabindex", "-1");
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
    expect(trigger()).toHaveAttribute("aria-controls", content.id);
    expect(trigger()).toHaveAttribute("data-state", "open");
    expect(container.contains(content)).toBe(false);
    const positioner = content.parentElement;
    expect(positioner).toHaveAttribute("data-slot", "positioner");
    // The portal host is a `display: contents` wrapper appended to the body.
    expect(positioner?.parentElement?.parentElement).toBe(document.body);
    expect(positioner?.style.position).toBe("fixed");
    expect(screen.getAllByRole("menuitem")).toHaveLength(5);
  });

  it("closes on a second click of the trigger", async () => {
    const user = userEvent.setup();
    render(Example, { modal: false });
    await user.click(trigger());
    expect(menu()).not.toBeNull();
    await user.click(trigger());
    expect(menu()).toBeNull();
  });

  it("does not open from a disabled trigger", async () => {
    const user = userEvent.setup();
    render(DisabledTriggerExample);
    const disabled = screen.getByRole("button", { name: "Actions" });
    expect(disabled).toBeDisabled();
    expect(disabled).toHaveAttribute("data-disabled", "");
    await user.click(disabled);
    expect(disabled).toHaveAttribute("aria-expanded", "false");
  });

  describe("ARIA and data attributes", () => {
    const attributesOf = (element: Element, prefix: string) =>
      element
        .getAttributeNames()
        .filter((name) => name.startsWith(prefix) && name !== "data-scope" && name !== "data-slot");

    /** Checks one rendered part against its spec contract and returns it. */
    function expectMatchesSpec(slot: (typeof dropdownMenuAnatomy.parts)[number], index = 0) {
      const part = dropdownMenuSpec.parts[slot] as {
        role?: string;
        dataAttrs: readonly string[];
        dataStates?: readonly string[];
        ariaAttrs?: readonly string[];
      };
      const element = document.querySelectorAll(`[data-slot="${slot}"]`)[index];
      expect(element, slot).toBeTruthy();
      expect(element, slot).toHaveAttribute("data-scope", "dropdown-menu");
      if (part.role) expect(element, slot).toHaveAttribute("role", part.role);
      else expect(element, slot).not.toHaveAttribute("role");
      for (const name of attributesOf(element!, "data-")) {
        expect(part.dataAttrs, `${slot} emits ${name}`).toContain(name);
      }
      for (const name of attributesOf(element!, "aria-")) {
        expect(part.ariaAttrs ?? [], `${slot} emits ${name}`).toContain(name);
      }
      const state = element!.getAttribute("data-state");
      if (state !== null) expect(part.dataStates, `${slot} state ${state}`).toContain(state);
      return element!;
    }

    it("emits only what the spec lists on every part while the menu is closed", async () => {
      render(FullExample);
      await settle();
      for (const slot of dropdownMenuAnatomy.parts) {
        if (slot === "sub" || slot === "shortcut") continue;
        expectMatchesSpec(slot);
      }
      expect(expectMatchesSpec("trigger")).toHaveAttribute("data-state", "closed");
      expect(expectMatchesSpec("positioner")).toHaveAttribute("data-state", "closed");
      expect(expectMatchesSpec("content")).toHaveAttribute("data-state", "closed");
      expect(expectMatchesSpec("sub-trigger")).toHaveAttribute("data-state", "closed");
      expect(expectMatchesSpec("sub-content")).toHaveAttribute("data-state", "closed");
    });

    it("emits only what the spec lists on every part while the menu is open", async () => {
      render(FullExample, { defaultOpen: true });
      await settle();
      for (const slot of dropdownMenuAnatomy.parts) {
        if (slot === "sub" || slot === "shortcut") continue;
        expectMatchesSpec(slot);
      }
      const content = expectMatchesSpec("content");
      expect(content).toHaveAttribute("data-state", "open");
      expect(content).toHaveAttribute("aria-labelledby", expectMatchesSpec("trigger").id);
      expect(expectMatchesSpec("trigger")).toHaveAttribute("aria-controls", content.id);
    });

    it("gives the checkbox items, radio items, and indicators their state and aria-checked", async () => {
      render(FullExample, { defaultOpen: true });
      await settle();
      const [toolbar, statusBar] = [
        expectMatchesSpec("checkbox-item", 0),
        expectMatchesSpec("checkbox-item", 1),
      ];
      expect(toolbar).toHaveAttribute("aria-checked", "true");
      expect(toolbar).toHaveAttribute("data-state", "checked");
      expect(statusBar).toHaveAttribute("aria-checked", "mixed");
      expect(statusBar).toHaveAttribute("data-state", "indeterminate");
      const [small, large] = [
        expectMatchesSpec("radio-item", 0),
        expectMatchesSpec("radio-item", 1),
      ];
      expect(small).toHaveAttribute("aria-checked", "true");
      expect(small).toHaveAttribute("data-state", "checked");
      expect(large).toHaveAttribute("aria-checked", "false");
      expect(large).toHaveAttribute("data-state", "unchecked");
      expect(large).toHaveAttribute("aria-disabled", "true");
      expect(large).toHaveAttribute("data-disabled", "");
      expect(large).not.toHaveAttribute("tabindex");
      expect(expectMatchesSpec("item-indicator", 0)).toHaveAttribute("data-state", "checked");
      expect(expectMatchesSpec("item-indicator", 1)).toHaveAttribute("data-state", "indeterminate");
      expect(expectMatchesSpec("item-indicator", 3)).toHaveAttribute("data-state", "unchecked");
      expect(expectMatchesSpec("item-indicator", 0)).toHaveAttribute("aria-hidden", "true");
    });

    it("gives the sub trigger the menu item role and the aria of the submenu it opens", async () => {
      render(FullExample, { defaultOpen: true });
      await settle();
      const subTrigger = expectMatchesSpec("sub-trigger");
      const subContent = expectMatchesSpec("sub-content");
      expect(subTrigger).toHaveAttribute("role", "menuitem");
      expect(subTrigger).toHaveAttribute("aria-haspopup", "menu");
      expect(subTrigger).toHaveAttribute("aria-expanded", "false");
      expect(subTrigger).not.toHaveAttribute("aria-controls");
      expect(subContent).toHaveAttribute("aria-labelledby", subTrigger.id);
      expect(subContent).toHaveAttribute("role", "menu");
    });

    it("emits the decorative parts: arrow, shortcut, separator, group, and label", async () => {
      render(FullExample, { defaultOpen: true });
      await settle();
      expect(expectMatchesSpec("arrow")).toHaveAttribute("aria-hidden", "true");
      expect(expectMatchesSpec("separator")).toHaveAttribute("aria-orientation", "horizontal");
      const group = expectMatchesSpec("group");
      const label = expectMatchesSpec("label");
      expect(group).toHaveAttribute("aria-labelledby", label.id);
      const shortcut = document.querySelector('[data-slot="shortcut"]');
      expect(shortcut).toHaveAttribute("data-scope", "dropdown-menu");
      expect(shortcut?.tagName).toBe("SPAN");
      expect(shortcut).toHaveTextContent("⌘+");
    });
  });

  describe("ids", () => {
    it("derives the part ids from id and lets ids override them", async () => {
      const user = userEvent.setup();
      render(Example, { id: "file", ids: { content: "file-menu" } });
      await user.click(trigger());
      await settle();
      expect(trigger()).toHaveAttribute("id", "file:trigger");
      expect(trigger()).toHaveAttribute("aria-controls", "file-menu");
      expect(screen.getByRole("menu", { name: "Actions" })).toHaveAttribute("id", "file-menu");
      expect(document.querySelector('[data-slot="positioner"]')).toHaveAttribute(
        "id",
        "file:positioner",
      );
    });

    it("generates stable ids for the parts and for every item", async () => {
      const user = userEvent.setup();
      render(Example);
      await user.click(trigger());
      const ids = screen.getAllByRole("menuitem").map((element) => element.id);
      expect(ids.every(Boolean)).toBe(true);
      expect(new Set(ids).size).toBe(ids.length);
      expect(trigger().id).toMatch(/:trigger$/);
    });

    it("generates ids from $props.id() that differ per root", () => {
      render(TwinExample);
      const ids = [...document.querySelectorAll('[data-slot="trigger"]')].map(
        (element) => element.id,
      );
      expect(ids).toHaveLength(2);
      expect(ids[0]).toMatch(/^kimak-.+:trigger$/);
      expect(ids[0]).not.toBe(ids[1]);
    });

    it("lets an item take the id it is given", async () => {
      const user = userEvent.setup();
      render(ItemIdExample);
      await settle();
      await user.keyboard("{ArrowDown}");
      expect(item("Copy")).toHaveAttribute("id", "copy-item");
      expect(item("Copy")).toHaveFocus();
    });

    it("derives the ids of a submenu from its own id", async () => {
      const user = userEvent.setup();
      render(Example);
      await user.click(trigger());
      await user.click(item("More"));
      await settle();
      const subContent = screen.getByRole("menu", { name: "More" });
      expect(item("More").id).toMatch(/:sub-trigger$/);
      expect(subContent.id).toBe(item("More").id.replace(":sub-trigger", ":sub-content"));
      expect(item("More")).toHaveAttribute("aria-controls", subContent.id);
    });
  });

  describe("open state", () => {
    it("starts open with defaultOpen", async () => {
      render(Example, { defaultOpen: true });
      await settle();
      expect(menu()).not.toBeNull();
      expect(trigger()).toHaveAttribute("aria-expanded", "true");
    });

    it("opens uncontrolled and reports onOpenChange once per change", async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();
      render(Example, { onOpenChange });
      await user.click(trigger());
      expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(true);
      await user.keyboard("{Escape}");
      expect(onOpenChange).toHaveBeenCalledTimes(2);
      expect(onOpenChange).toHaveBeenLastCalledWith(false);
    });

    it("follows the controlled open prop", async () => {
      const user = userEvent.setup();
      render(ControlledExample);
      await user.click(screen.getByRole("button", { name: "Open from outside" }));
      await settle();
      expect(menu()).not.toBeNull();
      expect(status()).toHaveTextContent("open");
      await user.keyboard("{Escape}");
      expect(menu()).toBeNull();
      expect(status()).toHaveTextContent("closed");
    });

    it("stays open when the controlled parent ignores the request to close", async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();
      render(KeptOpenExample, { onOpenChange });
      await settle();
      await user.keyboard("{Escape}");
      expect(onOpenChange).toHaveBeenCalledWith(false);
      expect(menu()).not.toBeNull();
      expect(item("Copy")).toBeInTheDocument();
    });

    it("keeps the positioner and the content mounted while closed with forceMount", async () => {
      const user = userEvent.setup();
      render(Example, { forceMount: true });
      const content = document.querySelector('[data-slot="content"]');
      expect(content).toHaveAttribute("data-state", "closed");
      expect(document.querySelector('[data-slot="positioner"]')).toHaveAttribute(
        "data-state",
        "closed",
      );
      expect(trigger()).toHaveAttribute("aria-expanded", "false");
      await user.click(trigger());
      expect(content).toHaveAttribute("data-state", "open");
      await user.keyboard("{Escape}");
      expect(document.querySelector('[data-slot="content"]')).toBe(content);
      expect(content).toHaveAttribute("data-state", "closed");
    });

    it("keeps the content mounted until its exit animation finishes", async () => {
      const user = userEvent.setup();
      const exit = stubExitAnimation();
      const { container } = render(Example);
      await user.click(trigger());
      await settle();
      const content = screen.getByRole("menu", { name: "Actions" });

      await user.keyboard("{Escape}");
      expect(screen.getByRole("menu", { name: "Actions" })).toBe(content);
      expect(content).toHaveAttribute("data-state", "closed");
      expect(trigger()).toHaveAttribute("aria-expanded", "false");
      // The page is usable again while the exit animation plays.
      expect(trigger()).toHaveFocus();
      expect(container).not.toHaveAttribute("inert");
      expect(document.documentElement.style.overflow).toBe("");

      exit.finish();
      await waitFor(() => expect(menu()).toBeNull());
    });

    it("exposes the open state and the highlight through useDropdownMenu", async () => {
      const user = userEvent.setup();
      render(StatusExample);
      expect(status()).toHaveTextContent("closed:none");
      await user.click(trigger());
      expect(status()).toHaveTextContent("open:none");
      await user.keyboard("{ArrowDown}");
      expect(status()).toHaveTextContent("open:set");
    });

    it("writes every change back to bind:open, also on a variable that starts undefined", async () => {
      const user = userEvent.setup();
      render(UnsetBoundExample);
      expect(screen.getByText("undefined")).toBeInTheDocument();
      await user.click(trigger());
      expect(screen.getByRole("status", { hidden: true })).toHaveTextContent("true");
      await user.keyboard("{Escape}");
      expect(screen.getByRole("status", { hidden: true })).toHaveTextContent("false");
    });
  });

  describe("keyboard", () => {
    type User = ReturnType<typeof userEvent.setup>;
    type Outcome = (
      user: User,
      binding: PressTarget,
      onAction: Mock<(name: string) => void>,
    ) => Promise<void>;

    /** Opens the menu with the keyboard, the way a keyboard user does. */
    async function openWithKeyboard(user: User, key = "{Enter}") {
      focusTrigger();
      await user.keyboard(key);
    }

    /** Opens the "More" submenu with the keyboard and leaves focus on its first item. */
    async function openSubmenu(user: User) {
      await openWithKeyboard(user);
      await user.keyboard("{ArrowDown}{ArrowDown}");
      expect(item("More")).toHaveFocus();
      await user.keyboard("{Enter}");
      expect(item("Save as")).toHaveFocus();
    }

    function openAndToggle(first: string) {
      return async (user: User, binding: PressTarget) => {
        focusTrigger();
        await press(user, binding);
        expect(menu()).not.toBeNull();
        expect(item(first)).toHaveFocus();
        // The same key on the trigger closes an open menu.
        focusTrigger();
        await press(user, binding);
        expect(menu()).toBeNull();
      };
    }

    const activateHighlighted: Outcome = async (user, binding, onAction) => {
      await openWithKeyboard(user);
      expect(item("Copy")).toHaveFocus();
      await press(user, binding);
      expect(onAction).toHaveBeenCalledExactlyOnceWith("copy");
      expect(menu()).toBeNull();
      expect(trigger()).toHaveFocus();
    };

    const closeTree: Outcome = async (user, binding) => {
      await openSubmenu(user);
      await press(user, binding);
      expect(menu()).toBeNull();
      expect(screen.queryByRole("menu", { name: "More" })).toBeNull();
      expect(trigger()).toHaveFocus();
    };

    const opensSubmenu: Outcome = async (user, binding) => {
      await openWithKeyboard(user);
      await user.keyboard("{ArrowDown}{ArrowDown}");
      expect(item("More")).toHaveFocus();
      await press(user, binding);
      expect(screen.getByRole("menu", { name: "More" })).toBeInTheDocument();
      expect(item("Save as")).toHaveFocus();
      expect(item("Save as")).toHaveAttribute("data-highlighted", "");
      expect(item("More")).toHaveAttribute("aria-expanded", "true");
    };

    const closesSubmenu: Outcome = async (user, binding) => {
      await openSubmenu(user);
      await press(user, binding);
      expect(screen.queryByRole("menu", { name: "More" })).toBeNull();
      expect(item("More")).toHaveFocus();
      expect(menu()).not.toBeNull();
    };

    /**
     * What each spec keyboard row does, keyed by `<key>:<slot>`. Every outcome runs the key on
     * the part the row names, and checks what the row says happens.
     */
    const outcomes: Record<string, { props?: Record<string, unknown>; run: Outcome }> = {
      "Enter:trigger": { props: { modal: false }, run: openAndToggle("Copy") },
      "Space:trigger": { props: { modal: false }, run: openAndToggle("Copy") },
      "Arrow Down:trigger": {
        props: { modal: false },
        run: async (user, binding) => {
          focusTrigger();
          await press(user, binding);
          expect(item("Copy")).toHaveFocus();
          expect(item("Copy")).toHaveAttribute("data-highlighted", "");
          // Open already: the key moves focus to the first enabled item.
          focusTrigger();
          await press(user, binding);
          expect(item("Copy")).toHaveFocus();
        },
      },
      "Arrow Up:trigger": {
        props: { modal: false },
        run: async (user, binding) => {
          focusTrigger();
          await press(user, binding);
          expect(item("Delete")).toHaveFocus();
          focusTrigger();
          await press(user, binding);
          expect(item("Delete")).toHaveFocus();
        },
      },
      "Arrow Down:content": {
        run: async (user, binding) => {
          await user.click(trigger());
          expect(screen.getByRole("menu", { name: "Actions" })).toHaveFocus();
          await press(user, binding);
          expect(item("Copy")).toHaveFocus();
          // Cut is disabled, so the next one is Paste; the end of the menu is a stop.
          await press(user, binding);
          expect(item("Paste")).toHaveFocus();
          await press(user, binding);
          await press(user, binding);
          expect(item("Delete")).toHaveFocus();
          await press(user, binding);
          expect(item("Delete")).toHaveFocus();
        },
      },
      "Arrow Up:content": {
        run: async (user, binding) => {
          await user.click(trigger());
          await press(user, binding);
          expect(item("Delete")).toHaveFocus();
          await press(user, binding);
          expect(item("More")).toHaveFocus();
          await user.keyboard("{Home}");
          await press(user, binding);
          expect(item("Copy")).toHaveFocus();
        },
      },
      "Home:content": {
        run: async (user, binding) => {
          await openWithKeyboard(user, "{ArrowUp}");
          expect(item("Delete")).toHaveFocus();
          await press(user, binding);
          expect(item("Copy")).toHaveFocus();
        },
      },
      "End:content": {
        run: async (user, binding) => {
          await openWithKeyboard(user);
          await press(user, binding);
          expect(item("Delete")).toHaveFocus();
        },
      },
      "Enter:content": { run: activateHighlighted },
      "Space:content": { run: activateHighlighted },
      "Escape:content": {
        run: async (user, binding) => {
          await openWithKeyboard(user);
          await press(user, binding);
          expect(menu()).toBeNull();
          expect(trigger()).toHaveFocus();
        },
      },
      "Escape:sub-content": {
        run: async (user, binding) => {
          await openSubmenu(user);
          await press(user, binding);
          expect(screen.queryByRole("menu", { name: "More" })).toBeNull();
          expect(item("More")).toHaveFocus();
          expect(menu()).not.toBeNull();
        },
      },
      "Tab:content": { run: closeTree },
      "Shift + Tab:content": { run: closeTree },
      "Character:content": {
        run: async (user, binding) => {
          await openWithKeyboard(user);
          await press(user, binding, { character: "p" });
          expect(item("Paste")).toHaveFocus();
        },
      },
      "Arrow Right:sub-trigger": { run: opensSubmenu },
      "Arrow Left:sub-trigger": { props: { dir: "rtl" }, run: opensSubmenu },
      "Enter:sub-trigger": { run: opensSubmenu },
      "Space:sub-trigger": { run: opensSubmenu },
      "Arrow Left:sub-content": { run: closesSubmenu },
      "Arrow Right:sub-content": { props: { dir: "rtl" }, run: closesSubmenu },
    };

    it.each(dropdownMenuSpec.keyboard)("$key on $slot: $then", async (binding) => {
      const user = userEvent.setup();
      const outcome = outcomes[`${binding.key}:${binding.slot}`]!;
      const onAction = vi.fn<(name: string) => void>();
      render(Example, { onAction, ...outcome.props });
      await outcome.run(user, binding, onAction);
    });

    it("has an outcome for every spec keyboard row, and no other", () => {
      expect(Object.keys(outcomes).sort()).toEqual(
        dropdownMenuSpec.keyboard.map((binding) => `${binding.key}:${binding.slot}`).sort(),
      );
    });

    it("activates the highlighted item through its own click handler on Enter and Space", async () => {
      const user = userEvent.setup();
      const onAction = vi.fn();
      render(Example, { onAction });
      await openWithKeyboard(user);
      await user.keyboard("{Enter}");
      expect(onAction).toHaveBeenLastCalledWith("copy");
      await openWithKeyboard(user);
      await user.keyboard("{ArrowDown}");
      await user.keyboard(" ");
      expect(onAction).toHaveBeenLastCalledWith("paste");
      expect(onAction).toHaveBeenCalledTimes(2);
    });

    it("does nothing on Enter and Space while no item is highlighted", async () => {
      const user = userEvent.setup();
      const onAction = vi.fn();
      render(Example, { onAction });
      await user.click(trigger());
      await user.keyboard("{Enter} ");
      expect(onAction).not.toHaveBeenCalled();
      expect(menu()).not.toBeNull();
    });

    it("stops at the ends of the menu by default and wraps with loopFocus", async () => {
      const user = userEvent.setup();
      const { unmount } = render(Example);
      await openWithKeyboard(user);
      await user.keyboard("{ArrowUp}");
      expect(item("Copy")).toHaveFocus();
      unmount();

      render(Example, { loopFocus: true });
      await openWithKeyboard(user);
      await user.keyboard("{ArrowUp}");
      expect(item("Delete")).toHaveFocus();
      await user.keyboard("{ArrowDown}");
      expect(item("Copy")).toHaveFocus();
    });

    it("keeps the menu open on Escape with closeOnEscape false", async () => {
      const user = userEvent.setup();
      render(Example, { closeOnEscape: false });
      await openWithKeyboard(user);
      await user.keyboard("{Escape}");
      expect(menu()).not.toBeNull();
    });

    it("mirrors the keys that open and close a submenu with dir rtl", async () => {
      const user = userEvent.setup();
      render(Example, { dir: "rtl" });
      await openWithKeyboard(user);
      await user.keyboard("{ArrowDown}{ArrowDown}");
      await user.keyboard("{ArrowRight}");
      expect(screen.queryByRole("menu", { name: "More" })).toBeNull();
      await user.keyboard("{ArrowLeft}");
      expect(screen.getByRole("menu", { name: "More" })).toHaveAttribute("dir", "rtl");
      await user.keyboard("{ArrowRight}");
      expect(screen.queryByRole("menu", { name: "More" })).toBeNull();
    });

    it("takes dir from a DirectionProvider, for the menu and its submenus", async () => {
      const user = userEvent.setup();
      render(DirectionExample, { dir: "rtl" });
      await user.click(trigger());
      expect(screen.getByRole("menu", { name: "Actions" })).toHaveAttribute("dir", "rtl");
      await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}{ArrowLeft}");
      expect(screen.getByRole("menu", { name: "More" })).toHaveAttribute("dir", "rtl");
    });
  });

  describe("pointer", () => {
    it("highlights and focuses the item the pointer moves over", async () => {
      const user = userEvent.setup();
      render(Example);
      await user.click(trigger());
      await user.hover(item("Paste"));
      expect(item("Paste")).toHaveAttribute("data-highlighted", "");
      expect(item("Paste")).toHaveFocus();
      await user.hover(item("Copy"));
      expect(item("Copy")).toHaveAttribute("data-highlighted", "");
      expect(item("Paste")).not.toHaveAttribute("data-highlighted");
    });

    it("gives the highlight up when the pointer leaves the item, and keeps focus on the menu", async () => {
      const user = userEvent.setup();
      render(Example);
      await user.click(trigger());
      await user.hover(item("Paste"));
      await user.unhover(item("Paste"));
      expect(document.querySelector("[data-highlighted]")).toBeNull();
      expect(screen.getByRole("menu", { name: "Actions" })).toHaveFocus();
    });

    it("keeps focus on the trigger when the pointer leaves the clicked item while the menu closes", async () => {
      const user = userEvent.setup();
      const exit = stubExitAnimation();
      render(Example);
      await user.click(trigger());
      await settle();
      const paste = item("Paste");
      await user.click(paste);
      await settle();
      // The content stays mounted for its exit animation, with the pointer still over the item.
      expect(screen.getByRole("menu", { name: "Actions" })).toHaveAttribute("data-state", "closed");
      expect(trigger()).toHaveFocus();
      await fireEvent.pointerMove(paste);
      await fireEvent.pointerLeave(paste);
      await settle();
      expect(trigger()).toHaveFocus();
      exit.finish();
      await waitFor(() => expect(menu()).toBeNull());
      expect(trigger()).toHaveFocus();
    });

    it("does not highlight a disabled item", async () => {
      const user = userEvent.setup();
      render(Example);
      await user.click(trigger());
      await user.hover(item("Copy"));
      await user.hover(item("Cut"));
      expect(item("Cut")).toHaveAttribute("aria-disabled", "true");
      expect(item("Cut")).toHaveAttribute("data-disabled", "");
      expect(item("Cut")).not.toHaveAttribute("data-highlighted");
      expect(document.querySelector("[data-highlighted]")).toBeNull();
    });

    it("runs the item's onclick on click and closes the menu", async () => {
      const user = userEvent.setup();
      const onAction = vi.fn();
      render(Example, { onAction });
      await user.click(trigger());
      await user.click(item("Paste"));
      expect(onAction).toHaveBeenCalledExactlyOnceWith("paste");
      expect(menu()).toBeNull();
      expect(trigger()).toHaveFocus();
    });

    it("does nothing when a disabled item is clicked", async () => {
      const user = userEvent.setup();
      const onAction = vi.fn();
      render(Example, { onAction });
      await user.click(trigger());
      await user.click(item("Cut"));
      expect(onAction).not.toHaveBeenCalled();
      expect(menu()).not.toBeNull();
    });

    it("keeps the menu open when closeOnSelect is false", async () => {
      const user = userEvent.setup();
      const onclick = vi.fn();
      render(RefreshExample, { onclick });
      await user.click(trigger());
      await user.click(item("Refresh"));
      expect(onclick).toHaveBeenCalledTimes(1);
      expect(menu()).not.toBeNull();
    });

    it("closes on a press outside, and a modal menu returns focus to the trigger", async () => {
      const user = userEvent.setup();
      render(Example);
      await user.click(trigger());
      await user.pointer({ keys: "[MouseLeft]", target: document.body });
      expect(menu()).toBeNull();
      await waitFor(() => expect(trigger()).toHaveFocus());
    });

    it("stays open on a press outside with closeOnInteractOutside false", async () => {
      const user = userEvent.setup();
      render(Example, { modal: false, closeOnInteractOutside: false });
      await user.click(trigger());
      await user.click(screen.getByRole("button", { name: "Outside" }));
      expect(menu()).not.toBeNull();
    });
  });

  describe("focus", () => {
    it("moves focus to the menu, with nothing highlighted, when it is opened with the pointer", async () => {
      const user = userEvent.setup();
      render(Example);
      await user.click(trigger());
      expect(screen.getByRole("menu", { name: "Actions" })).toHaveFocus();
      expect(document.querySelector("[data-highlighted]")).toBeNull();
    });

    it("moves focus to the first enabled item when it is opened with Enter, Space, or Arrow Down", async () => {
      const user = userEvent.setup();
      for (const key of ["{Enter}", " ", "{ArrowDown}"]) {
        const { unmount } = render(Example);
        focusTrigger();
        await user.keyboard(key);
        expect(item("Copy")).toHaveFocus();
        expect(item("Copy")).toHaveAttribute("data-highlighted", "");
        unmount();
      }
    });

    it("moves focus to the last enabled item when it is opened with Arrow Up", async () => {
      const user = userEvent.setup();
      render(Example);
      focusTrigger();
      await user.keyboard("{ArrowUp}");
      expect(item("Delete")).toHaveFocus();
    });

    it("returns focus to the trigger on Escape, on item activation, and on Tab", async () => {
      const user = userEvent.setup();
      render(Example);
      for (const close of ["{Escape}", "{Enter}", "{Tab}"]) {
        focusTrigger();
        await user.keyboard("{ArrowDown}");
        await user.keyboard(close);
        expect(menu()).toBeNull();
        expect(trigger()).toHaveFocus();
      }
    });

    it("leaves focus where the user put it after a press outside a menu that is not modal", async () => {
      const user = userEvent.setup();
      render(Example, { modal: false });
      await user.click(trigger());
      await user.click(screen.getByRole("button", { name: "Outside" }));
      expect(menu()).toBeNull();
      expect(screen.getByRole("button", { name: "Outside" })).toHaveFocus();
    });
  });

  describe("modal", () => {
    it("locks the page scroll and makes the page inert while open, and restores both on close", async () => {
      const user = userEvent.setup();
      const { container } = render(Example);
      await user.click(trigger());

      expect(document.documentElement.style.overflow).toBe("hidden");
      expect(container).toHaveAttribute("inert");
      expect(container).toHaveAttribute("aria-hidden", "true");
      expect(screen.getByRole("menu", { name: "Actions" })).not.toHaveAttribute("inert");

      await user.keyboard("{Escape}");
      expect(document.documentElement.style.overflow).toBe("");
      expect(container).not.toHaveAttribute("inert");
      expect(container).not.toHaveAttribute("aria-hidden");
    });

    it("keeps a submenu usable while the page behind is inert", async () => {
      const user = userEvent.setup();
      const onAction = vi.fn();
      render(Example, { onAction });
      await user.click(trigger());
      await user.click(item("More"));
      const sub = screen.getByRole("menu", { name: "More" });
      expect(sub).not.toHaveAttribute("inert");
      expect(sub.closest("[inert]")).toBeNull();
      await user.click(item("Print"));
      expect(onAction).toHaveBeenCalledWith("print");
      expect(document.documentElement.style.overflow).toBe("");
    });

    it("does not lock, hide, or block anything while not modal", async () => {
      const user = userEvent.setup();
      const { container } = render(Example, { modal: false });
      await user.click(trigger());
      expect(document.documentElement.style.overflow).toBe("");
      expect(container).not.toHaveAttribute("inert");
      expect(screen.getByRole("button", { name: "Outside" })).toBeInTheDocument();
    });
  });

  describe("composition", () => {
    it("composes an item onto a link with as and activates it like a click", async () => {
      const user = userEvent.setup();
      const onclick = vi.fn((event: Event) => event.preventDefault());
      render(LinkItemExample, { onclick });
      await settle();
      const link = item("Docs");
      expect(link.tagName).toBe("A");
      expect(link).toHaveAttribute("href", "/docs");
      expect(link).toHaveAttribute("data-slot", "item");
      expect(link).toHaveAttribute("role", "menuitem");
      await user.keyboard("{ArrowDown}{Enter}");
      expect(onclick).toHaveBeenCalledTimes(1);
      expect(screen.queryByRole("menu")).toBeNull();
    });

    it("keeps a disabled item from running an onclick that arrives with as", async () => {
      const user = userEvent.setup();
      const onclick = vi.fn((event: Event) => event.preventDefault());
      render(LinkItemExample, { onclick, disabled: true });
      await settle();
      await user.click(item("Docs"));
      expect(onclick).not.toHaveBeenCalled();
    });

    it("composes as onto the trigger", () => {
      render(LinkTriggerExample);
      const custom = screen.getByTestId("custom");
      expect(custom.tagName).toBe("A");
      expect(custom).toHaveAttribute("data-slot", "trigger");
      expect(custom).toHaveAttribute("aria-haspopup", "menu");
      expect(custom).not.toHaveAttribute("type");
    });

    it("forwards host attributes, refs, and handlers to the parts", async () => {
      const user = userEvent.setup();
      const onTriggerRef = vi.fn();
      const onContentRef = vi.fn();
      const onclick = vi.fn();
      render(HostExample, { onTriggerRef, onContentRef, onclick });
      expect(trigger()).toHaveClass("trigger");
      expect(onTriggerRef).toHaveBeenCalledWith(trigger());
      await user.click(trigger());
      expect(onclick).toHaveBeenCalledTimes(1);
      expect(menu()).not.toBeNull();
      const content = screen.getByRole("menu", { name: "Actions" });
      expect(content).toHaveClass("content");
      expect(content).toHaveAttribute("data-extra", "");
      expect(onContentRef).toHaveBeenCalledWith(content);
      expect(content.parentElement).toHaveClass("positioner");
      expect(item("Copy")).toHaveClass("item");
    });

    it("renders into the container of a portal", async () => {
      const user = userEvent.setup();
      const host = document.createElement("div");
      document.body.append(host);
      render(ContainerExample, { container: host });
      await user.click(trigger());
      expect(host.contains(screen.getByRole("menu", { name: "Actions" }))).toBe(true);
    });
  });

  describe("event delegation", () => {
    // Svelte delegates `click`, `keydown`, and `pointermove` to the root. The machine's handlers
    // find their item by `currentTarget.id` and their content by `currentTarget`, so the element a
    // handler was written on must be what `currentTarget` reads, in a portalled submenu too.
    it("passes the element a handler was written on as currentTarget", async () => {
      const user = userEvent.setup();
      const seen = new Map<string, EventTarget | null>();
      render(DelegationExample, {
        onEvent: (name: string, event: Event) => seen.set(name, event.currentTarget),
      });
      await settle();

      await user.hover(item("Copy"));
      expect(seen.get("copy:pointermove")).toBe(item("Copy"));
      await user.click(item("Copy"));
      expect(seen.get("copy:click")).toBe(item("Copy"));
      await user.keyboard("{ArrowDown}");
      expect(seen.get("content:keydown")).toBe(screen.getByRole("menu", { name: "Actions" }));

      await user.hover(item("More"));
      expect(seen.get("more:pointermove")).toBe(item("More"));
      await user.click(item("More"));
      await settle();
      const sub = screen.getByRole("menu", { name: "More" });
      await user.hover(item("Save as"));
      expect(seen.get("save:pointermove")).toBe(item("Save as"));
      await user.click(item("Save as"));
      expect(seen.get("save:click")).toBe(item("Save as"));
      await user.keyboard("{ArrowDown}");
      expect(seen.get("sub:keydown")).toBe(sub);
    });

    it("highlights the item of a portalled submenu that the pointer moves over", async () => {
      const user = userEvent.setup();
      render(DelegationExample, { onEvent: () => {} });
      await user.click(item("More"));
      await settle();
      await user.hover(item("Save as"));
      expect(item("Save as")).toHaveAttribute("data-highlighted", "");
      expect(item("Save as")).toHaveFocus();
      // The sub trigger keeps the highlight of the menu around it while its submenu is open.
      expect(item("More")).toHaveAttribute("data-highlighted", "");
      expect(item("Copy")).not.toHaveAttribute("data-highlighted");
    });

    it("activates the item of a portalled submenu with the keys, through the content's key handler", async () => {
      const user = userEvent.setup();
      render(DelegationExample, { onEvent: () => {} });
      await user.click(item("More"));
      await settle();
      await user.hover(item("Save as"));
      await user.keyboard("{Enter}");
      // `closeOnSelect` is false on this item: the menu stays, and the item is still highlighted.
      expect(screen.getByRole("menu", { name: "More" })).toBeInTheDocument();
      expect(item("Save as")).toHaveAttribute("data-highlighted", "");
    });
  });

  describe("inside a dialog", () => {
    it("closes the menu first on Escape, then the dialog on the next", async () => {
      const user = userEvent.setup();
      render(DialogExample);
      await user.click(screen.getByText("Edit"));
      await user.click(trigger());
      expect(menu()).not.toBeNull();
      await user.keyboard("{Escape}");
      expect(menu()).toBeNull();
      expect(screen.getByRole("dialog", { name: "Profile" })).toBeInTheDocument();
      expect(trigger()).toHaveFocus();
      await user.keyboard("{Escape}");
      expect(screen.queryByRole("dialog")).toBeNull();
    });

    it("keeps the menu usable although the modal dialog made the page inert", async () => {
      const user = userEvent.setup();
      const onAction = vi.fn();
      render(DialogExample, { onAction });
      await user.click(screen.getByText("Edit"));
      await user.click(trigger());
      const content = screen.getByRole("menu", { name: "Actions" });
      expect(content.closest("[inert]")).toBeNull();
      await user.click(item("Paste"));
      expect(onAction).toHaveBeenCalledWith("paste");
      expect(menu()).toBeNull();
      // The dialog is usable again.
      const dialog = screen.getByRole("dialog", { name: "Profile" });
      expect(dialog.closest("[inert]")).toBeNull();
      expect(trigger().closest("[inert]")).toBeNull();
    });

    it("moves focus into the menu and keeps it there inside a modal dialog", async () => {
      const user = userEvent.setup();
      render(DialogExample, { onAction: vi.fn() });
      await user.click(screen.getByText("Edit"));
      await user.click(trigger());
      expect(screen.getByRole("menu", { name: "Actions" })).toHaveFocus();
      await user.keyboard("{ArrowDown}");
      expect(item("Copy")).toHaveFocus();
    });
  });

  describe("cleanup", () => {
    it("leaves no inert marks, scroll lock, or open submenu behind when it unmounts while open", async () => {
      const user = userEvent.setup();
      const { container, unmount } = render(Example);
      await user.click(trigger());
      await user.click(item("More"));
      expect(document.documentElement.style.overflow).toBe("hidden");
      unmount();
      expect(document.documentElement.style.overflow).toBe("");
      expect(document.querySelector("[inert]")).toBeNull();
      expect(document.querySelector("[aria-hidden]")).toBeNull();
      expect(container.innerHTML).toBe("");
      expect(document.body.querySelector("[data-scope]")).toBeNull();
    });

    it("removes every document listener it added when it unmounts while open", async () => {
      const user = userEvent.setup();
      const { unmount } = render(Example);
      const added: Array<[string, unknown]> = [];
      const removed: Array<[string, unknown]> = [];
      const add = vi.spyOn(document, "addEventListener").mockImplementation(function (
        this: Document,
        ...args: Parameters<Document["addEventListener"]>
      ) {
        added.push([args[0], args[1]]);
        return EventTarget.prototype.addEventListener.apply(this, args);
      });
      const remove = vi.spyOn(document, "removeEventListener").mockImplementation(function (
        this: Document,
        ...args: Parameters<Document["removeEventListener"]>
      ) {
        removed.push([args[0], args[1]]);
        return EventTarget.prototype.removeEventListener.apply(this, args);
      });
      await user.click(trigger());
      await user.click(item("More"));
      expect(added.length).toBeGreaterThan(0);
      unmount();
      for (const entry of added) {
        expect(removed, `${entry[0]} listener is removed`).toContainEqual(entry);
      }
      add.mockRestore();
      remove.mockRestore();
    });

    it("does not open a submenu after it unmounted while the pointer rested on its sub trigger", async () => {
      vi.useFakeTimers();
      try {
        const onOpenChange = vi.fn();
        const { unmount } = render(Example, { subProps: { onOpenChange } });
        await fireEvent.click(trigger());
        await settle();
        await fireEvent.pointerEnter(item("More"));
        await fireEvent.pointerMove(item("More"));
        unmount();
        // The sub trigger's ref reports its removal a microtask later and cancels the timer then.
        await settle();
        vi.advanceTimersByTime(1000);
        await settle();
        expect(onOpenChange).not.toHaveBeenCalled();
        expect(document.querySelector('[data-scope="dropdown-menu"]')).toBeNull();
      } finally {
        vi.useRealTimers();
      }
    });

    it("stops listening for a press outside once it closed", async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();
      render(Example, { modal: false, onOpenChange });
      await user.click(trigger());
      await user.keyboard("{Escape}");
      onOpenChange.mockClear();
      await user.click(screen.getByRole("button", { name: "Outside" }));
      await user.keyboard("{Escape}");
      expect(onOpenChange).not.toHaveBeenCalled();
    });

    it("keeps the effects running across re-renders of the content", async () => {
      const user = userEvent.setup();
      render(CounterExample);
      await settle();
      await user.click(item("Count 0"));
      await user.click(item("Count 1"));
      // Restarted effects would unlock and lock the scroll again; the lock must have held.
      expect(document.documentElement.style.overflow).toBe("hidden");
      await user.keyboard("{Escape}");
      expect(document.documentElement.style.overflow).toBe("");
    });

    it("does not make an effect that sends events to the dropdown menu depend on it", async () => {
      const user = userEvent.setup();
      const onRun = vi.fn();
      // The machine tells its subscribers while the sender's effect runs: core reads the snapshot
      // there. That read must not subscribe the effect to the menu.
      render(EffectExample, { onRun });
      await settle();
      expect(menu()).not.toBeNull();
      expect(onRun).toHaveBeenCalledTimes(1);

      await user.keyboard("{ArrowDown}{Escape}");
      await settle();
      expect(menu()).toBeNull();
      expect(onRun).toHaveBeenCalledTimes(1);
    });

    it("gives the parts one service object per menu, the root's and each submenu's", async () => {
      let root: DropdownMenuService | undefined;
      let sub: DropdownMenuService | undefined;
      render(ServiceExample, {
        onService: (next: DropdownMenuService) => (root = next),
        onSubService: (next: DropdownMenuService) => (sub = next),
      });
      await settle();
      expect(root).toBeDefined();
      expect(sub).toBeDefined();
      expect(sub).not.toBe(root);
      expect(sub?.getSnapshot().props.parent).toBe(root);
      expect(root?.refs.trigger).toBe(trigger());
      expect(root?.refs.trigger).not.toBe(sub?.refs.trigger);
    });
  });

  describe("remounting", () => {
    it("opens, navigates a submenu, and cleans up, mounted twice in a row", async () => {
      const user = userEvent.setup();
      for (let round = 0; round < 2; round += 1) {
        const onAction = vi.fn();
        const { unmount } = render(Example, { onAction });
        focusTrigger();
        await user.keyboard("{Enter}");
        expect(item("Copy")).toHaveFocus();
        await user.keyboard("{ArrowDown}{ArrowDown}{ArrowRight}");
        expect(item("Save as")).toHaveFocus();
        await user.keyboard("{ArrowDown}{Enter}");
        expect(onAction).toHaveBeenCalledExactlyOnceWith("print");
        expect(menu()).toBeNull();
        expect(trigger()).toHaveFocus();
        expect(document.documentElement.style.overflow).toBe("");
        await user.click(trigger());
        unmount();
        expect(document.documentElement.style.overflow).toBe("");
        expect(document.querySelector("[inert]")).toBeNull();
      }
    });
  });

  describe("variant", () => {
    const noteAnatomy = createAnatomy("note-menu", [...dropdownMenuAnatomy.parts] as const);
    const noteVariant: DropdownMenuVariant = {
      anatomy: noteAnatomy,
      defaults: { modal: false },
    };

    it("emits the scope of the variant on every part, the submenu included", async () => {
      const user = userEvent.setup();
      render(VariantExample, { variant: noteVariant });
      await user.click(screen.getByText("Notes"));
      await user.click(screen.getByRole("menuitem", { name: "More" }));
      for (const slot of [
        "trigger",
        "positioner",
        "content",
        "item",
        "group",
        "label",
        "separator",
        "shortcut",
        "sub-trigger",
        "sub-positioner",
        "sub-content",
      ]) {
        expect(document.querySelector(`[data-slot="${slot}"]`), slot).toHaveAttribute(
          "data-scope",
          "note-menu",
        );
      }
      expect(document.querySelector('[data-scope="dropdown-menu"]')).toBeNull();
    });

    it("applies the defaults of the variant and keeps navigating with its selectors", async () => {
      const user = userEvent.setup();
      const { container } = render(VariantExample, { variant: noteVariant });
      await user.click(screen.getByText("Notes"));
      expect(container).not.toHaveAttribute("inert");
      await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}");
      expect(screen.getByRole("menuitem", { name: "Paste ⌘V" })).toHaveFocus();
      await user.keyboard("{ArrowUp}{ArrowRight}");
      expect(screen.getByRole("menuitem", { name: "Print" })).toHaveFocus();
    });

    it("reads the variant through useDropdownMenuVariant, and the plain menu elsewhere", async () => {
      const onVariant = vi.fn();
      const { unmount } = render(VariantProbeExample, { variant: noteVariant, onVariant });
      await settle();
      expect(onVariant).toHaveBeenLastCalledWith(noteVariant);
      unmount();
      render(VariantProbeExample, { onVariant });
      await settle();
      expect(onVariant).toHaveBeenLastCalledWith(dropdownMenuVariant);
    });
  });

  describe("accessibility", () => {
    it("has no axe violations while closed", async () => {
      const { container } = render(Example);
      await expectNoAxeViolations(container);
    });

    it("has no axe violations while open, with a submenu open", async () => {
      const user = userEvent.setup();
      render(Example);
      await user.click(trigger());
      await expectNoAxeViolations(document.body);
      await user.click(item("More"));
      expect(screen.getByRole("menu", { name: "More" })).toBeInTheDocument();
      await expectNoAxeViolations(document.body);
    });

    it("has no axe violations with every part rendered", async () => {
      render(FullExample, { defaultOpen: true });
      await settle();
      await expectNoAxeViolations(document.body);
    });
  });
});
