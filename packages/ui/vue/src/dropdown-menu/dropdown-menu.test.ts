import userEvent from "@testing-library/user-event";
import {
  DropdownMenuGroup as DropdownMenuGroupPart,
  DropdownMenuRadioGroup as DropdownMenuRadioGroupPart,
  DropdownMenuRoot,
  DropdownMenuSeparator as DropdownMenuSeparatorPart,
  DropdownMenuShortcut as DropdownMenuShortcutPart,
  DropdownMenuSub as DropdownMenuSubPart,
  DropdownMenuTrigger as DropdownMenuTriggerPart,
} from "@kimak/headless-vue/dropdown-menu";
import { expectNoAxeViolations } from "@kimak/test-utils";
import type { ComponentPublicInstance } from "vue";
import { defineComponent, h, ref } from "vue";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  dropdownMenuContentAttrs,
  dropdownMenuItemAttrs,
  dropdownMenuItemVariants,
  dropdownMenuLabelAttrs,
  dropdownMenuSubTriggerAttrs,
  useDropdownMenu,
} from "./index.js";
import {
  getAllByRole,
  getByRole,
  getByText,
  queryByRole,
  renderInto,
  renderTree,
  settle,
  unmountAll,
} from "./__fixtures__/queries.js";

const trigger = () => getByText("Actions", '[data-slot="trigger"]');
const item = (name: string) => getByRole("menuitem", name);

const Example = defineComponent({
  name: "DropdownMenuSugarExample",
  inheritAttrs: false,
  props: { showArrow: Boolean },
  setup(props, { attrs }) {
    return () =>
      h(DropdownMenu, attrs, () => [
        h(DropdownMenuTrigger, null, () => "Actions"),
        h(DropdownMenuContent, { class: "panel", showArrow: props.showArrow }, () => [
          h(DropdownMenuGroup, null, () => [
            h(DropdownMenuLabel, { inset: true }, () => "Edit"),
            h(DropdownMenuItem, { inset: true }, () => [
              "Copy",
              h(DropdownMenuShortcut, null, () => "⌘C"),
            ]),
            h(DropdownMenuItem, { variant: "destructive" }, () => "Delete"),
          ]),
          h(DropdownMenuSeparator),
          h(DropdownMenuCheckboxItem, { checked: true }, () => "Toolbar"),
          h(DropdownMenuRadioGroup, { value: "small" }, () => [
            h(DropdownMenuRadioItem, { value: "small" }, () => "Small"),
            h(DropdownMenuRadioItem, { value: "large" }, () => "Large"),
          ]),
          h(DropdownMenuSub, null, () => [
            h(DropdownMenuSubTrigger, { inset: true }, () => "More"),
            h(DropdownMenuSubContent, { class: "sub-panel" }, () =>
              h(DropdownMenuItem, null, () => "Print"),
            ),
          ]),
        ]),
      ]);
  },
});

describe("DropdownMenu sugar", () => {
  afterEach(() => {
    unmountAll();
  });

  it("exposes each part as a flat export and a namespace member", () => {
    expect(DropdownMenu.Root).toBe(DropdownMenuRoot);
    expect(DropdownMenu.Trigger).toBe(DropdownMenuTrigger);
    expect(DropdownMenu.Content).toBe(DropdownMenuContent);
    expect(DropdownMenu.Group).toBe(DropdownMenuGroup);
    expect(DropdownMenu.Label).toBe(DropdownMenuLabel);
    expect(DropdownMenu.Item).toBe(DropdownMenuItem);
    expect(DropdownMenu.CheckboxItem).toBe(DropdownMenuCheckboxItem);
    expect(DropdownMenu.RadioGroup).toBe(DropdownMenuRadioGroup);
    expect(DropdownMenu.RadioItem).toBe(DropdownMenuRadioItem);
    expect(DropdownMenu.Separator).toBe(DropdownMenuSeparator);
    expect(DropdownMenu.Shortcut).toBe(DropdownMenuShortcut);
    expect(DropdownMenu.Sub).toBe(DropdownMenuSub);
    expect(DropdownMenu.SubTrigger).toBe(DropdownMenuSubTrigger);
    expect(DropdownMenu.SubContent).toBe(DropdownMenuSubContent);
    // The static members live on a copy: the headless root does not carry them.
    expect(DropdownMenuRoot).not.toHaveProperty("Trigger");
  });

  it("re-exports the headless parts it does not change", () => {
    expect(DropdownMenuTrigger).toBe(DropdownMenuTriggerPart);
    expect(DropdownMenuGroup).toBe(DropdownMenuGroupPart);
    expect(DropdownMenuRadioGroup).toBe(DropdownMenuRadioGroupPart);
    expect(DropdownMenuSeparator).toBe(DropdownMenuSeparatorPart);
    expect(DropdownMenuShortcut).toBe(DropdownMenuShortcutPart);
    expect(DropdownMenuSub).toBe(DropdownMenuSubPart);
  });

  describe("DropdownMenuContent", () => {
    it("bundles a portal, the positioner, and the menu, with host attributes on the menu", async () => {
      const user = userEvent.setup();
      const { container } = await renderInto(Example);
      expect(queryByRole("menu")).toBeNull();
      await user.click(trigger());
      const content = getByRole("menu", "Actions");
      expect(content).toHaveAttribute("data-slot", "content");
      expect(content).toHaveClass("panel");
      expect(container.contains(content)).toBe(false);
      const positioner = content.parentElement;
      expect(positioner).toHaveAttribute("data-slot", "positioner");
      expect(positioner).not.toHaveClass("panel");
      expect(positioner?.parentElement).toBe(document.body);
    });

    it("renders into the container it is given", async () => {
      const user = userEvent.setup();
      const host = document.createElement("div");
      document.body.append(host);
      await renderTree(() =>
        h(DropdownMenu, null, () => [
          h(DropdownMenuTrigger, null, () => "Actions"),
          h(DropdownMenuContent, { container: host }, () =>
            h(DropdownMenuItem, null, () => "Copy"),
          ),
        ]),
      );
      await user.click(trigger());
      expect(host.contains(getByRole("menu"))).toBe(true);
    });

    it("keeps the positioner and the content mounted while closed with forceMount", async () => {
      await renderTree(() =>
        h(DropdownMenu, null, () => [
          h(DropdownMenuTrigger, null, () => "Actions"),
          h(DropdownMenuContent, { forceMount: true }, () =>
            h(DropdownMenuItem, null, () => "Copy"),
          ),
        ]),
      );
      expect(document.querySelector('[data-slot="content"]')).toHaveAttribute(
        "data-state",
        "closed",
      );
      expect(document.querySelector('[data-slot="positioner"]')).toHaveAttribute(
        "data-state",
        "closed",
      );
    });

    it("renders no arrow by default and an arrow in the positioner with showArrow", async () => {
      const user = userEvent.setup();
      const { unmount } = await renderInto(Example);
      await user.click(trigger());
      expect(document.querySelector('[data-slot="arrow"]')).toBeNull();
      unmount();

      await renderInto(Example, { showArrow: true });
      await user.click(trigger());
      const arrow = document.querySelector('[data-slot="arrow"]');
      expect(arrow).toHaveAttribute("aria-hidden", "true");
      // Beside the content, so its scrolling does not clip the arrow.
      expect(arrow?.parentElement).toHaveAttribute("data-slot", "positioner");
      expect(getByRole("menu").contains(arrow)).toBe(false);
    });

    it("forwards props to the positioner through positionerProps", async () => {
      const user = userEvent.setup();
      await renderTree(() =>
        h(DropdownMenu, null, () => [
          h(DropdownMenuTrigger, null, () => "Actions"),
          h(DropdownMenuContent, { positionerProps: { class: "wrapper" } }, () =>
            h(DropdownMenuItem, null, () => "Copy"),
          ),
        ]),
      );
      await user.click(trigger());
      expect(getByRole("menu").parentElement).toHaveClass("wrapper");
    });
  });

  describe("look props", () => {
    it("writes variant and inset on an item, and nothing when they are omitted", async () => {
      const user = userEvent.setup();
      await renderInto(Example, { defaultOpen: true });
      expect(item("Delete")).toHaveAttribute("data-variant", "destructive");
      expect(item("Delete")).not.toHaveAttribute("data-inset");
      expect(item("Copy⌘C")).toHaveAttribute("data-inset", "");
      expect(item("Copy⌘C")).not.toHaveAttribute("data-variant");
      expect(item("Copy⌘C")).toHaveAttribute("data-scope", "dropdown-menu");
      expect(item("Copy⌘C")).toHaveAttribute("data-slot", "item");
      await user.keyboard("{ArrowDown}");
      expect(item("Copy⌘C")).toHaveAttribute("data-highlighted", "");
    });

    it("lets a data attribute passed directly win over the look prop", async () => {
      await renderTree(() =>
        h(DropdownMenu, { defaultOpen: true }, () =>
          h(DropdownMenuContent, { "aria-label": "Actions" }, () =>
            h(
              DropdownMenuItem,
              { variant: "destructive", "data-variant": "default" },
              () => "Delete",
            ),
          ),
        ),
      );
      expect(item("Delete")).toHaveAttribute("data-variant", "default");
    });

    it("writes inset on a label and on a sub trigger", async () => {
      await renderInto(Example, { defaultOpen: true });
      expect(getByText("Edit")).toHaveAttribute("data-inset", "");
      expect(getByText("Edit")).toHaveAttribute("data-slot", "label");
      expect(item("More")).toHaveAttribute("data-inset", "");
      expect(item("More")).toHaveAttribute("data-slot", "sub-trigger");
    });

    it("keeps the behavior of the part: the labelled group, the disabled item", async () => {
      await renderTree(() =>
        h(DropdownMenu, { defaultOpen: true }, () =>
          h(DropdownMenuContent, { "aria-label": "Actions" }, () =>
            h(DropdownMenuGroup, null, () => [
              h(DropdownMenuLabel, null, () => "Edit"),
              h(DropdownMenuItem, { disabled: true, variant: "destructive" }, () => "Delete"),
            ]),
          ),
        ),
      );
      await settle();
      expect(getByRole("group", "Edit")).toBeInTheDocument();
      expect(item("Delete")).toHaveAttribute("aria-disabled", "true");
      expect(item("Delete")).toHaveAttribute("data-variant", "destructive");
    });
  });

  describe("bundled indicators", () => {
    it("bundles the indicator of a checkbox item, in front of its text", async () => {
      await renderInto(Example, { defaultOpen: true });
      const toolbar = getByRole("menuitemcheckbox", "Toolbar");
      const indicator = toolbar.querySelector('[data-slot="item-indicator"]');
      expect(indicator).toHaveAttribute("data-state", "checked");
      expect(indicator).toBeEmptyDOMElement();
      expect(toolbar.firstElementChild).toBe(indicator);
    });

    it("mounts the checkbox indicator only while the item is checked or indeterminate", async () => {
      const checked = ref<boolean | "indeterminate">(false);
      await renderTree(() =>
        h(DropdownMenu, { defaultOpen: true }, () =>
          h(DropdownMenuContent, { "aria-label": "View" }, () =>
            h(DropdownMenuCheckboxItem, { checked: checked.value }, () => "Toolbar"),
          ),
        ),
      );
      const toolbar = () => getByRole("menuitemcheckbox", "Toolbar");
      expect(toolbar().querySelector('[data-slot="item-indicator"]')).toBeNull();
      checked.value = "indeterminate";
      await settle();
      expect(toolbar().querySelector('[data-slot="item-indicator"]')).toHaveAttribute(
        "data-state",
        "indeterminate",
      );
    });

    it("bundles the indicator of a radio item, only on the checked one", async () => {
      await renderInto(Example, { defaultOpen: true });
      const small = getByRole("menuitemradio", "Small");
      const large = getByRole("menuitemradio", "Large");
      expect(small.querySelector('[data-slot="item-indicator"]')).not.toBeNull();
      expect(large.querySelector('[data-slot="item-indicator"]')).toBeNull();
    });

    it("keeps the behavior of the item: the parent owns the state", async () => {
      const user = userEvent.setup();
      const onCheckedChange = vi.fn();
      const onValueChange = vi.fn();
      await renderTree(() =>
        h(DropdownMenu, { defaultOpen: true }, () =>
          h(DropdownMenuContent, { "aria-label": "View" }, () => [
            h(DropdownMenuCheckboxItem, { checked: false, onCheckedChange }, () => "Toolbar"),
            h(DropdownMenuRadioGroup, { value: "a", onValueChange }, () => [
              h(DropdownMenuRadioItem, { value: "a" }, () => "A"),
              h(DropdownMenuRadioItem, { value: "b" }, () => "B"),
            ]),
          ]),
        ),
      );
      await user.click(getByRole("menuitemcheckbox", "Toolbar"));
      expect(onCheckedChange).toHaveBeenCalledWith(true);
      await user.click(getByRole("menuitemradio", "B"));
      expect(onValueChange).toHaveBeenCalledWith("b");
    });

    it("supports v-model:open, v-model:checked, and v-model:value through the sugar", async () => {
      const user = userEvent.setup();
      const open = ref(false);
      const checked = ref(false);
      const value = ref("a");
      await renderTree(() =>
        h(
          DropdownMenu,
          { open: open.value, "onUpdate:open": (next: boolean) => (open.value = next) },
          () => [
            h(DropdownMenuTrigger, null, () => "Actions"),
            h(DropdownMenuContent, null, () => [
              h(
                DropdownMenuCheckboxItem,
                {
                  checked: checked.value,
                  "onUpdate:checked": (next: boolean) => (checked.value = next),
                },
                () => "Toolbar",
              ),
              h(
                DropdownMenuRadioGroup,
                { value: value.value, "onUpdate:value": (next: string) => (value.value = next) },
                () => [
                  h(DropdownMenuRadioItem, { value: "a" }, () => "A"),
                  h(DropdownMenuRadioItem, { value: "b" }, () => "B"),
                ],
              ),
            ]),
          ],
        ),
      );
      await user.click(trigger());
      expect(open.value).toBe(true);
      await user.click(getByRole("menuitemcheckbox", "Toolbar"));
      expect(checked.value).toBe(true);
      expect(getByRole("menuitemcheckbox", "Toolbar")).toHaveAttribute("aria-checked", "true");
      await user.click(getByRole("menuitemradio", "B"));
      expect(value.value).toBe("b");
      expect(getByRole("menuitemradio", "B")).toHaveAttribute("aria-checked", "true");
    });
  });

  describe("submenu", () => {
    it("bundles a portal and the sub positioner around the sub content, with host attributes on the content", async () => {
      const user = userEvent.setup();
      await renderInto(Example);
      await user.click(trigger());
      await user.click(item("More"));
      await settle();
      const sub = getByRole("menu", "More");
      expect(sub).toHaveAttribute("data-slot", "sub-content");
      expect(sub).toHaveClass("sub-panel");
      expect(sub.parentElement).toHaveAttribute("data-slot", "sub-positioner");
      expect(sub.parentElement?.parentElement).toBe(document.body);
      await user.click(item("Print"));
      expect(queryByRole("menu")).toBeNull();
    });

    it("renders the sub content into the container it is given", async () => {
      const user = userEvent.setup();
      const host = document.createElement("div");
      document.body.append(host);
      await renderTree(() =>
        h(DropdownMenu, { defaultOpen: true }, () =>
          // The same container as the menu: a modal menu makes other nodes of the body inert.
          h(DropdownMenuContent, { "aria-label": "Actions", container: host }, () =>
            h(DropdownMenuSub, { defaultOpen: true }, () => [
              h(DropdownMenuSubTrigger, null, () => "More"),
              h(DropdownMenuSubContent, { container: host }, () =>
                h(DropdownMenuItem, null, () => "Print"),
              ),
            ]),
          ),
        ),
      );
      await settle();
      await user.keyboard("{ArrowDown}");
      expect(host.contains(getByRole("menu", "More"))).toBe(true);
    });

    it("keeps the sub content mounted while closed with forceMount", async () => {
      await renderTree(() =>
        h(DropdownMenu, { defaultOpen: true }, () =>
          h(DropdownMenuContent, { "aria-label": "Actions" }, () =>
            h(DropdownMenuSub, null, () => [
              h(DropdownMenuSubTrigger, null, () => "More"),
              h(DropdownMenuSubContent, { forceMount: true }, () =>
                h(DropdownMenuItem, null, () => "Print"),
              ),
            ]),
          ),
        ),
      );
      expect(document.querySelector('[data-slot="sub-content"]')).toHaveAttribute(
        "data-state",
        "closed",
      );
      expect(document.querySelector('[data-slot="sub-positioner"]')).toHaveAttribute(
        "data-state",
        "closed",
      );
    });
  });

  it("forwards host attributes and refs to the trigger and the items", async () => {
    const user = userEvent.setup();
    const triggerRef = ref<ComponentPublicInstance | null>(null);
    const itemRef = ref<ComponentPublicInstance | null>(null);
    const onClick = vi.fn();
    await renderTree(() =>
      h(DropdownMenu, null, () => [
        h(DropdownMenuTrigger, { ref: triggerRef, class: "trigger" }, () => "Actions"),
        h(DropdownMenuContent, null, () =>
          h(DropdownMenuItem, { ref: itemRef, class: "item", onClick }, () => "Copy"),
        ),
      ]),
    );
    expect(trigger()).toHaveClass("trigger");
    expect(triggerRef.value?.$el).toBe(trigger());
    await user.click(trigger());
    expect(item("Copy")).toHaveClass("item");
    expect(itemRef.value?.$el).toBe(item("Copy"));
    await user.click(item("Copy"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("renders an item as a link with as", async () => {
    await renderTree(() =>
      h(DropdownMenu, { defaultOpen: true }, () =>
        h(DropdownMenuContent, { "aria-label": "Actions" }, () =>
          h(DropdownMenuItem, { as: "a", href: "/docs", variant: "destructive" }, () => "Docs"),
        ),
      ),
    );
    expect(item("Docs").tagName).toBe("A");
    expect(item("Docs")).toHaveAttribute("href", "/docs");
    expect(item("Docs")).toHaveAttribute("data-variant", "destructive");
  });

  it("reads the menu through useDropdownMenu", async () => {
    const user = userEvent.setup();
    const Status = defineComponent({
      setup() {
        const getMenu = useDropdownMenu();
        return () => h("output", getMenu().open ? "open" : "closed");
      },
    });
    await renderTree(() =>
      h(DropdownMenu, { modal: false }, () => [
        h(DropdownMenuTrigger, null, () => "Actions"),
        h(Status),
        h(DropdownMenuContent, null, () => h(DropdownMenuItem, null, () => "Copy")),
      ]),
    );
    const output = () => document.querySelector("output");
    expect(output()).toHaveTextContent("closed");
    await user.click(trigger());
    expect(output()).toHaveTextContent("open");
  });

  describe("attrs helpers", () => {
    it("lists the item variants", () => {
      expect(dropdownMenuItemVariants).toEqual(["default", "destructive"]);
    });

    it("write the anatomy attrs and the look attributes that were set", () => {
      expect(dropdownMenuContentAttrs()).toEqual({
        "data-scope": "dropdown-menu",
        "data-slot": "content",
      });
      expect(dropdownMenuItemAttrs({ variant: "destructive", inset: true })).toEqual({
        "data-scope": "dropdown-menu",
        "data-slot": "item",
        "data-variant": "destructive",
        "data-inset": "",
      });
      expect(dropdownMenuLabelAttrs({ inset: true })).toHaveProperty("data-inset", "");
      expect(dropdownMenuSubTriggerAttrs()).not.toHaveProperty("data-inset");
    });
  });

  describe("accessibility", () => {
    it("has no axe violations while closed and while open with every part", async () => {
      const user = userEvent.setup();
      const { container } = await renderInto(Example);
      await expectNoAxeViolations(container);
      await user.click(trigger());
      await user.click(item("More"));
      await settle();
      expect(getAllByRole("menu")).toHaveLength(2);
      await expectNoAxeViolations(document.body);
    });
  });
});
