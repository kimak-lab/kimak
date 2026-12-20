import userEvent from "@testing-library/user-event";
import {
  ContextMenuGroup as ContextMenuGroupPart,
  ContextMenuRadioGroup as ContextMenuRadioGroupPart,
  ContextMenuRoot,
  ContextMenuSeparator as ContextMenuSeparatorPart,
  ContextMenuShortcut as ContextMenuShortcutPart,
  ContextMenuSub as ContextMenuSubPart,
  ContextMenuTrigger as ContextMenuTriggerPart,
} from "@kimak/headless-vue/context-menu";
import { expectNoAxeViolations } from "@kimak/test-utils";
import type { ComponentPublicInstance } from "vue";
import { defineComponent, h, ref } from "vue";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
  contextMenuContentAttrs,
  contextMenuItemAttrs,
  contextMenuItemVariants,
  contextMenuLabelAttrs,
  contextMenuSubTriggerAttrs,
  contextMenuTriggerAttrs,
  useContextMenu,
} from "./index.js";
import {
  getByRole,
  getByText,
  queryByRole,
  renderInto,
  renderTree,
  settle,
  unmountAll,
} from "../dropdown-menu/__fixtures__/queries.js";

const area = () => getByText("Canvas", '[data-slot="trigger"]');
const item = (name: string) => getByRole("menuitem", name);

async function rightClick(user: ReturnType<typeof userEvent.setup>) {
  await user.pointer({
    keys: "[MouseRight]",
    target: area(),
    coords: { clientX: 40, clientY: 50 },
  });
  await settle();
}

const Example = defineComponent({
  name: "ContextMenuSugarExample",
  inheritAttrs: false,
  setup(_props, { attrs }) {
    return () =>
      h(ContextMenu, attrs, () => [
        h(ContextMenuTrigger, null, () => "Canvas"),
        h(ContextMenuContent, { class: "panel", "aria-label": "Canvas actions" }, () => [
          h(ContextMenuGroup, null, () => [
            h(ContextMenuLabel, { inset: true }, () => "Edit"),
            h(ContextMenuItem, { inset: true }, () => [
              "Copy",
              h(ContextMenuShortcut, null, () => "⌘C"),
            ]),
            h(ContextMenuItem, { variant: "destructive" }, () => "Delete"),
          ]),
          h(ContextMenuSeparator),
          h(ContextMenuCheckboxItem, { checked: true }, () => "Toolbar"),
          h(ContextMenuRadioGroup, { value: "small" }, () => [
            h(ContextMenuRadioItem, { value: "small" }, () => "Small"),
            h(ContextMenuRadioItem, { value: "large" }, () => "Large"),
          ]),
          h(ContextMenuSub, null, () => [
            h(ContextMenuSubTrigger, { inset: true }, () => "More"),
            h(ContextMenuSubContent, { class: "sub-panel" }, () =>
              h(ContextMenuItem, null, () => "Print"),
            ),
          ]),
        ]),
      ]);
  },
});

describe("ContextMenu sugar", () => {
  afterEach(() => {
    unmountAll();
  });

  it("exposes each part as a flat export and a namespace member", () => {
    expect(ContextMenu.Root).toBe(ContextMenuRoot);
    expect(ContextMenu.Trigger).toBe(ContextMenuTrigger);
    expect(ContextMenu.Content).toBe(ContextMenuContent);
    expect(ContextMenu.Group).toBe(ContextMenuGroup);
    expect(ContextMenu.Label).toBe(ContextMenuLabel);
    expect(ContextMenu.Item).toBe(ContextMenuItem);
    expect(ContextMenu.CheckboxItem).toBe(ContextMenuCheckboxItem);
    expect(ContextMenu.RadioGroup).toBe(ContextMenuRadioGroup);
    expect(ContextMenu.RadioItem).toBe(ContextMenuRadioItem);
    expect(ContextMenu.Separator).toBe(ContextMenuSeparator);
    expect(ContextMenu.Shortcut).toBe(ContextMenuShortcut);
    expect(ContextMenu.Sub).toBe(ContextMenuSub);
    expect(ContextMenu.SubTrigger).toBe(ContextMenuSubTrigger);
    expect(ContextMenu.SubContent).toBe(ContextMenuSubContent);
    // The static members live on a copy: the headless root does not carry them.
    expect(ContextMenuRoot).not.toHaveProperty("Trigger");
  });

  it("re-exports the headless parts it does not change", () => {
    expect(ContextMenuTrigger).toBe(ContextMenuTriggerPart);
    expect(ContextMenuGroup).toBe(ContextMenuGroupPart);
    expect(ContextMenuRadioGroup).toBe(ContextMenuRadioGroupPart);
    expect(ContextMenuSeparator).toBe(ContextMenuSeparatorPart);
    expect(ContextMenuShortcut).toBe(ContextMenuShortcutPart);
    expect(ContextMenuSub).toBe(ContextMenuSubPart);
  });

  describe("ContextMenuContent", () => {
    it("bundles a portal, the positioner, and the menu, with host attributes on the menu", async () => {
      const user = userEvent.setup();
      const { container } = await renderInto(Example);
      expect(queryByRole("menu")).toBeNull();
      await rightClick(user);
      const content = getByRole("menu", "Canvas actions");
      expect(content).toHaveAttribute("data-slot", "content");
      expect(content).toHaveAttribute("data-scope", "context-menu");
      expect(content).toHaveClass("panel");
      expect(container.contains(content)).toBe(false);
      const positioner = content.parentElement;
      expect(positioner).toHaveAttribute("data-slot", "positioner");
      expect(positioner).not.toHaveClass("panel");
      expect(positioner?.parentElement).toBe(document.body);
    });

    it("renders no arrow", async () => {
      const user = userEvent.setup();
      await renderInto(Example);
      await rightClick(user);
      expect(document.querySelector('[data-slot="arrow"]')).toBeNull();
    });

    it("renders into the container it is given", async () => {
      const user = userEvent.setup();
      const host = document.createElement("div");
      document.body.append(host);
      await renderTree(() =>
        h(ContextMenu, null, () => [
          h(ContextMenuTrigger, null, () => "Canvas"),
          h(ContextMenuContent, { container: host, "aria-label": "Actions" }, () =>
            h(ContextMenuItem, null, () => "Copy"),
          ),
        ]),
      );
      await rightClick(user);
      expect(host.contains(getByRole("menu"))).toBe(true);
    });

    it("keeps the positioner and the content mounted while closed with forceMount", async () => {
      await renderTree(() =>
        h(ContextMenu, null, () => [
          h(ContextMenuTrigger, null, () => "Canvas"),
          h(ContextMenuContent, { forceMount: true, "aria-label": "Actions" }, () =>
            h(ContextMenuItem, null, () => "Copy"),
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

    it("forwards props to the positioner through positionerProps", async () => {
      const user = userEvent.setup();
      await renderTree(() =>
        h(ContextMenu, null, () => [
          h(ContextMenuTrigger, null, () => "Canvas"),
          h(
            ContextMenuContent,
            { positionerProps: { class: "wrapper" }, "aria-label": "Actions" },
            () => h(ContextMenuItem, null, () => "Copy"),
          ),
        ]),
      );
      await rightClick(user);
      expect(getByRole("menu").parentElement).toHaveClass("wrapper");
    });
  });

  describe("look props", () => {
    it("writes variant and inset on an item, and nothing when they are omitted", async () => {
      const user = userEvent.setup();
      await renderInto(Example);
      await rightClick(user);
      expect(item("Delete")).toHaveAttribute("data-variant", "destructive");
      expect(item("Delete")).not.toHaveAttribute("data-inset");
      expect(item("Copy⌘C")).toHaveAttribute("data-inset", "");
      expect(item("Copy⌘C")).not.toHaveAttribute("data-variant");
      expect(item("Copy⌘C")).toHaveAttribute("data-scope", "context-menu");
      expect(item("Copy⌘C")).toHaveAttribute("data-slot", "item");
    });

    it("lets a data attribute passed directly win over the look prop", async () => {
      const user = userEvent.setup();
      await renderTree(() =>
        h(ContextMenu, null, () => [
          h(ContextMenuTrigger, null, () => "Canvas"),
          h(ContextMenuContent, { "aria-label": "Actions" }, () =>
            h(
              ContextMenuItem,
              { variant: "destructive", "data-variant": "default" },
              () => "Delete",
            ),
          ),
        ]),
      );
      await rightClick(user);
      expect(item("Delete")).toHaveAttribute("data-variant", "default");
    });

    it("writes inset on a label and on a sub trigger", async () => {
      const user = userEvent.setup();
      await renderInto(Example);
      await rightClick(user);
      expect(getByText("Edit")).toHaveAttribute("data-inset", "");
      expect(getByText("Edit")).toHaveAttribute("data-slot", "label");
      expect(item("More")).toHaveAttribute("data-inset", "");
      expect(item("More")).toHaveAttribute("data-slot", "sub-trigger");
    });

    it("keeps the behavior of the part: the labelled group, the disabled item", async () => {
      const user = userEvent.setup();
      await renderTree(() =>
        h(ContextMenu, null, () => [
          h(ContextMenuTrigger, null, () => "Canvas"),
          h(ContextMenuContent, { "aria-label": "Actions" }, () =>
            h(ContextMenuGroup, null, () => [
              h(ContextMenuLabel, null, () => "Edit"),
              h(ContextMenuItem, { disabled: true, variant: "destructive" }, () => "Delete"),
            ]),
          ),
        ]),
      );
      await rightClick(user);
      expect(getByRole("group", "Edit")).toBeInTheDocument();
      expect(item("Delete")).toHaveAttribute("aria-disabled", "true");
      expect(item("Delete")).toHaveAttribute("data-variant", "destructive");
    });
  });

  describe("bundled indicators", () => {
    it("bundles the indicator of a checkbox item, in front of its text", async () => {
      const user = userEvent.setup();
      await renderInto(Example);
      await rightClick(user);
      const toolbar = getByRole("menuitemcheckbox", "Toolbar");
      const indicator = toolbar.querySelector('[data-slot="item-indicator"]');
      expect(indicator).toHaveAttribute("data-state", "checked");
      expect(indicator).toHaveAttribute("data-scope", "context-menu");
      expect(indicator).toBeEmptyDOMElement();
      expect(toolbar.firstElementChild).toBe(indicator);
    });

    it("bundles the indicator of a radio item, only on the checked one", async () => {
      const user = userEvent.setup();
      await renderInto(Example);
      await rightClick(user);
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
        h(ContextMenu, null, () => [
          h(ContextMenuTrigger, null, () => "Canvas"),
          h(ContextMenuContent, { "aria-label": "View" }, () => [
            h(ContextMenuCheckboxItem, { checked: false, onCheckedChange }, () => "Toolbar"),
            h(ContextMenuRadioGroup, { value: "a", onValueChange }, () => [
              h(ContextMenuRadioItem, { value: "a" }, () => "A"),
              h(ContextMenuRadioItem, { value: "b" }, () => "B"),
            ]),
          ]),
        ]),
      );
      await rightClick(user);
      await user.click(getByRole("menuitemcheckbox", "Toolbar"));
      expect(onCheckedChange).toHaveBeenCalledWith(true);
      await user.click(getByRole("menuitemradio", "B"));
      expect(onValueChange).toHaveBeenCalledWith("b");
    });

    it("supports v-model:checked, v-model:value, and v-model:open of a submenu through the sugar", async () => {
      const user = userEvent.setup();
      const checked = ref(false);
      const value = ref("a");
      const open = ref(false);
      await renderTree(() =>
        h(ContextMenu, null, () => [
          h(ContextMenuTrigger, null, () => "Canvas"),
          h(ContextMenuContent, { "aria-label": "View" }, () => [
            h(
              ContextMenuCheckboxItem,
              {
                checked: checked.value,
                "onUpdate:checked": (next: boolean) => (checked.value = next),
              },
              () => "Toolbar",
            ),
            h(
              ContextMenuRadioGroup,
              { value: value.value, "onUpdate:value": (next: string) => (value.value = next) },
              () => [
                h(ContextMenuRadioItem, { value: "a" }, () => "A"),
                h(ContextMenuRadioItem, { value: "b" }, () => "B"),
              ],
            ),
            h(
              ContextMenuSub,
              { open: open.value, "onUpdate:open": (next: boolean) => (open.value = next) },
              () => [
                h(ContextMenuSubTrigger, null, () => "More"),
                h(ContextMenuSubContent, null, () => h(ContextMenuItem, null, () => "Print")),
              ],
            ),
          ]),
        ]),
      );
      await rightClick(user);
      await user.click(getByRole("menuitemcheckbox", "Toolbar"));
      expect(checked.value).toBe(true);
      expect(getByRole("menuitemcheckbox", "Toolbar")).toHaveAttribute("aria-checked", "true");
      await user.click(getByRole("menuitemradio", "B"));
      expect(value.value).toBe("b");
      expect(getByRole("menuitemradio", "B")).toHaveAttribute("aria-checked", "true");
      await user.click(item("More"));
      expect(open.value).toBe(true);
      expect(getByRole("menu", "More")).toBeInTheDocument();
    });
  });

  describe("submenu", () => {
    it("bundles a portal and the sub positioner around the sub content, with host attributes on the content", async () => {
      const user = userEvent.setup();
      await renderInto(Example);
      await rightClick(user);
      await user.click(item("More"));
      await settle();
      const sub = getByRole("menu", "More");
      expect(sub).toHaveAttribute("data-slot", "sub-content");
      expect(sub).toHaveAttribute("data-scope", "context-menu");
      expect(sub).toHaveClass("sub-panel");
      expect(sub.parentElement).toHaveAttribute("data-slot", "sub-positioner");
      expect(sub.parentElement?.parentElement).toBe(document.body);
      await user.click(item("Print"));
      expect(queryByRole("menu")).toBeNull();
    });

    it("keeps the sub content mounted while closed with forceMount", async () => {
      const user = userEvent.setup();
      await renderTree(() =>
        h(ContextMenu, { modal: false }, () => [
          h(ContextMenuTrigger, null, () => "Canvas"),
          h(ContextMenuContent, { "aria-label": "Actions" }, () =>
            h(ContextMenuSub, null, () => [
              h(ContextMenuSubTrigger, null, () => "More"),
              h(ContextMenuSubContent, { forceMount: true }, () =>
                h(ContextMenuItem, null, () => "Print"),
              ),
            ]),
          ),
        ]),
      );
      await rightClick(user);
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

  it("forwards host attributes and refs to the area and the items", async () => {
    const user = userEvent.setup();
    const areaRef = ref<ComponentPublicInstance | null>(null);
    const itemRef = ref<ComponentPublicInstance | null>(null);
    const onClick = vi.fn();
    await renderTree(() =>
      h(ContextMenu, null, () => [
        h(ContextMenuTrigger, { ref: areaRef, class: "area" }, () => "Canvas"),
        h(ContextMenuContent, { "aria-label": "Actions" }, () =>
          h(ContextMenuItem, { ref: itemRef, class: "item", onClick }, () => "Copy"),
        ),
      ]),
    );
    expect(area()).toHaveClass("area");
    expect(areaRef.value?.$el).toBe(area());
    await rightClick(user);
    expect(item("Copy")).toHaveClass("item");
    expect(itemRef.value?.$el).toBe(item("Copy"));
    await user.click(item("Copy"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("does not open from a disabled area", async () => {
    await renderTree(() =>
      h(ContextMenu, null, () => [
        h(ContextMenuTrigger, { disabled: true }, () => "Canvas"),
        h(ContextMenuContent, { "aria-label": "Actions" }, () =>
          h(ContextMenuItem, null, () => "Copy"),
        ),
      ]),
    );
    const event = new MouseEvent("contextmenu", {
      bubbles: true,
      cancelable: true,
      button: 2,
      clientX: 4,
      clientY: 5,
    });
    // A prevented event returns false: the browser's menu would not open.
    expect(area().dispatchEvent(event)).toBe(true);
    await settle();
    expect(queryByRole("menu")).toBeNull();
    expect(area()).toHaveAttribute("data-disabled", "");
  });

  it("renders an item as a link with as", async () => {
    const user = userEvent.setup();
    await renderTree(() =>
      h(ContextMenu, null, () => [
        h(ContextMenuTrigger, null, () => "Canvas"),
        h(ContextMenuContent, { "aria-label": "Actions" }, () =>
          h(ContextMenuItem, { as: "a", href: "/docs", variant: "destructive" }, () => "Docs"),
        ),
      ]),
    );
    await rightClick(user);
    expect(item("Docs").tagName).toBe("A");
    expect(item("Docs")).toHaveAttribute("href", "/docs");
    expect(item("Docs")).toHaveAttribute("data-variant", "destructive");
  });

  it("reads the menu through useContextMenu", async () => {
    const user = userEvent.setup();
    const Status = defineComponent({
      setup() {
        const getMenu = useContextMenu();
        return () => h("output", getMenu().open ? "open" : "closed");
      },
    });
    await renderTree(() =>
      h(ContextMenu, { modal: false }, () => [
        h(ContextMenuTrigger, null, () => "Canvas"),
        h(Status),
        h(ContextMenuContent, { "aria-label": "Actions" }, () =>
          h(ContextMenuItem, null, () => "Copy"),
        ),
      ]),
    );
    const output = () => document.querySelector("output");
    expect(output()).toHaveTextContent("closed");
    await rightClick(user);
    expect(output()).toHaveTextContent("open");
  });

  describe("attrs helpers", () => {
    it("lists the item variants", () => {
      expect(contextMenuItemVariants).toEqual(["default", "destructive"]);
    });

    it("write the context menu scope and the look attributes that were set", () => {
      expect(contextMenuTriggerAttrs()).toEqual({
        "data-scope": "context-menu",
        "data-slot": "trigger",
      });
      expect(contextMenuContentAttrs()).toEqual({
        "data-scope": "context-menu",
        "data-slot": "content",
      });
      expect(contextMenuItemAttrs({ variant: "destructive", inset: true })).toEqual({
        "data-scope": "context-menu",
        "data-slot": "item",
        "data-variant": "destructive",
        "data-inset": "",
      });
      expect(contextMenuLabelAttrs({ inset: true })).toHaveProperty("data-inset", "");
      expect(contextMenuSubTriggerAttrs()).not.toHaveProperty("data-inset");
    });
  });

  describe("accessibility", () => {
    it("has no axe violations while closed and while open with every part", async () => {
      const user = userEvent.setup();
      const { container } = await renderInto(Example);
      await expectNoAxeViolations(container);
      await rightClick(user);
      await user.click(item("More"));
      await settle();
      await expectNoAxeViolations(document.body);
    });
  });
});
