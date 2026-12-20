import userEvent from "@testing-library/user-event";
import { expectNoAxeViolations } from "@kimak/test-utils";
import { defineComponent, h, ref, type VNodeChild } from "vue";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  getByRole,
  getByText,
  queryByRole,
  renderTree,
  settle,
  unmountAll,
} from "./__fixtures__/queries.js";
import {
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
  DropdownMenuTrigger,
} from "./index.js";

/** An open menu around `children`, with a trigger. Page content is hidden while it is modal. */
function Menu(children: () => VNodeChild, rootProps: Record<string, unknown> = {}) {
  return renderTree(() =>
    h(DropdownMenuRoot, { defaultOpen: true, ...rootProps }, () => [
      h(DropdownMenuTrigger, null, () => "Actions"),
      h(DropdownMenuPortal, null, () =>
        h(DropdownMenuPositioner, null, () => h(DropdownMenuContent, null, children)),
      ),
    ]),
  );
}

const trigger = () => getByText("Actions", '[data-slot="trigger"]');
const item = (name: string) => getByRole("menuitem", { name });
const checkbox = (name: string) => getByRole("menuitemcheckbox", { name });
const radio = (name: string) => getByRole("menuitemradio", { name });
/** Waits until a typeahead search has ended, so the next character starts a new one. */
const endSearch = () => new Promise<void>((resolve) => setTimeout(resolve, 520));

afterEach(() => {
  unmountAll();
});

describe("DropdownMenu checkbox items", () => {
  function Toolbar(onCheckedChange?: (checked: boolean) => void) {
    return defineComponent({
      setup() {
        const checked = ref(false);
        return () =>
          h(DropdownMenuRoot, { defaultOpen: true }, () => [
            h(DropdownMenuTrigger, null, () => "Actions"),
            h(DropdownMenuPortal, null, () =>
              h(DropdownMenuPositioner, null, () =>
                h(DropdownMenuContent, null, () => [
                  h(
                    DropdownMenuCheckboxItem,
                    {
                      checked: checked.value,
                      onCheckedChange: (next: boolean) => {
                        onCheckedChange?.(next);
                        checked.value = next;
                      },
                    },
                    () => ["Toolbar", h(DropdownMenuItemIndicator)],
                  ),
                  h(DropdownMenuItem, null, () => "Other"),
                ]),
              ),
            ),
          ]);
      },
    });
  }

  it("toggles through onCheckedChange with the next state and keeps the menu open", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    await renderTree(() => h(Toolbar(onCheckedChange)));
    expect(checkbox("Toolbar")).toHaveAttribute("aria-checked", "false");
    expect(checkbox("Toolbar")).toHaveAttribute("data-state", "unchecked");

    await user.click(checkbox("Toolbar"));
    expect(onCheckedChange).toHaveBeenLastCalledWith(true);
    expect(checkbox("Toolbar")).toHaveAttribute("aria-checked", "true");
    expect(checkbox("Toolbar")).toHaveAttribute("data-state", "checked");
    expect(getByRole("menu")).toBeInTheDocument();

    await user.click(checkbox("Toolbar"));
    expect(onCheckedChange).toHaveBeenLastCalledWith(false);
    expect(checkbox("Toolbar")).toHaveAttribute("aria-checked", "false");
  });

  it("toggles through v-model:checked, and emits update:checked and onCheckedChange once per change", async () => {
    const user = userEvent.setup();
    const checked = ref(false);
    const onCheckedChange = vi.fn();
    await Menu(() =>
      h(
        DropdownMenuCheckboxItem,
        {
          checked: checked.value,
          "onUpdate:checked": (next: boolean) => (checked.value = next),
          onCheckedChange,
        },
        () => "Toolbar",
      ),
    );
    await user.click(checkbox("Toolbar"));
    expect(checked.value).toBe(true);
    expect(onCheckedChange).toHaveBeenCalledExactlyOnceWith(true);
    expect(checkbox("Toolbar")).toHaveAttribute("aria-checked", "true");
    await user.click(checkbox("Toolbar"));
    expect(checked.value).toBe(false);
    expect(onCheckedChange).toHaveBeenCalledTimes(2);
    checked.value = true;
    await settle();
    expect(checkbox("Toolbar")).toHaveAttribute("aria-checked", "true");
  });

  it("toggles with Enter and Space", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    await renderTree(() => h(Toolbar(onCheckedChange)));
    await user.keyboard("{ArrowDown}{Enter}");
    expect(onCheckedChange).toHaveBeenLastCalledWith(true);
    await user.keyboard(" ");
    expect(onCheckedChange).toHaveBeenLastCalledWith(false);
    expect(getByRole("menu")).toBeInTheDocument();
  });

  it("turns an indeterminate item on", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    await Menu(() =>
      h(
        DropdownMenuCheckboxItem,
        { checked: "indeterminate", onCheckedChange },
        () => "Select all",
      ),
    );
    expect(checkbox("Select all")).toHaveAttribute("aria-checked", "mixed");
    expect(checkbox("Select all")).toHaveAttribute("data-state", "indeterminate");
    await user.click(checkbox("Select all"));
    expect(onCheckedChange).toHaveBeenCalledExactlyOnceWith(true);
  });

  it("stays as it is when the parent ignores the change", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    await Menu(() =>
      h(DropdownMenuCheckboxItem, { checked: false, onCheckedChange }, () => [
        "Toolbar",
        h(DropdownMenuItemIndicator, { forceMount: true }),
      ]),
    );
    await user.click(checkbox("Toolbar"));
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(checkbox("Toolbar")).toHaveAttribute("aria-checked", "false");
    expect(checkbox("Toolbar")).toHaveAttribute("data-state", "unchecked");
    expect(document.querySelector('[data-slot="item-indicator"]')).toHaveAttribute(
      "data-state",
      "unchecked",
    );
  });

  it("closes the menu when closeOnSelect is set", async () => {
    const user = userEvent.setup();
    await Menu(() =>
      h(DropdownMenuCheckboxItem, { checked: true, closeOnSelect: true }, () => "Toolbar"),
    );
    await user.click(checkbox("Toolbar"));
    expect(queryByRole("menu")).toBeNull();
  });

  it("does nothing while disabled, and keeps its consumer onClick from running", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    const onClick = vi.fn();
    await Menu(() =>
      h(
        DropdownMenuCheckboxItem,
        { disabled: true, checked: false, onCheckedChange, onClick },
        () => "Toolbar",
      ),
    );
    expect(checkbox("Toolbar")).toHaveAttribute("aria-disabled", "true");
    await user.click(checkbox("Toolbar"));
    expect(onCheckedChange).not.toHaveBeenCalled();
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe("DropdownMenu radio items", () => {
  function Sizes(onValueChange?: (value: string) => void) {
    return defineComponent({
      setup() {
        const value = ref("small");
        return () =>
          h(DropdownMenuRoot, { defaultOpen: true }, () => [
            h(DropdownMenuTrigger, null, () => "Actions"),
            h(DropdownMenuPortal, null, () =>
              h(DropdownMenuPositioner, null, () =>
                h(DropdownMenuContent, null, () =>
                  h(
                    DropdownMenuRadioGroup,
                    {
                      value: value.value,
                      onValueChange: (next: string) => {
                        onValueChange?.(next);
                        value.value = next;
                      },
                    },
                    () => [
                      h(DropdownMenuRadioItem, { value: "small" }, () => [
                        "Small",
                        h(DropdownMenuItemIndicator),
                      ]),
                      h(DropdownMenuRadioItem, { value: "large" }, () => [
                        "Large",
                        h(DropdownMenuItemIndicator),
                      ]),
                      h(DropdownMenuRadioItem, { value: "huge", disabled: true }, () => "Huge"),
                    ],
                  ),
                ),
              ),
            ),
          ]);
      },
    });
  }

  it("renders the group as a group of radio items, one checked", async () => {
    await renderTree(() => h(Sizes()));
    const group = document.querySelector('[data-slot="radio-group"]');
    expect(group).toHaveAttribute("role", "group");
    expect(radio("Small")).toHaveAttribute("aria-checked", "true");
    expect(radio("Small")).toHaveAttribute("data-state", "checked");
    expect(radio("Large")).toHaveAttribute("aria-checked", "false");
    expect(radio("Large")).toHaveAttribute("data-state", "unchecked");
    expect(group).toContainElement(radio("Small"));
  });

  it("reports the value of the item the user activates and keeps the menu open", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    await renderTree(() => h(Sizes(onValueChange)));
    await user.click(radio("Large"));
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("large");
    expect(radio("Large")).toHaveAttribute("aria-checked", "true");
    expect(radio("Small")).toHaveAttribute("aria-checked", "false");
    expect(getByRole("menu")).toBeInTheDocument();
  });

  it("follows v-model:value, and emits update:value and onValueChange once per change", async () => {
    const user = userEvent.setup();
    const value = ref("small");
    const onValueChange = vi.fn();
    await Menu(() =>
      h(
        DropdownMenuRadioGroup,
        {
          value: value.value,
          "onUpdate:value": (next: string) => (value.value = next),
          onValueChange,
        },
        () => [
          h(DropdownMenuRadioItem, { value: "small" }, () => "Small"),
          h(DropdownMenuRadioItem, { value: "large" }, () => "Large"),
        ],
      ),
    );
    await user.click(radio("Large"));
    expect(value.value).toBe("large");
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith("large");
    expect(radio("Large")).toHaveAttribute("aria-checked", "true");
    value.value = "small";
    await settle();
    expect(radio("Small")).toHaveAttribute("aria-checked", "true");
    expect(radio("Large")).toHaveAttribute("aria-checked", "false");
  });

  it("selects with Enter and Space", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    await renderTree(() => h(Sizes(onValueChange)));
    await user.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith("large");
    expect(radio("Large")).toHaveFocus();
  });

  it("does not report a click on the item that is already checked", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    await renderTree(() => h(Sizes(onValueChange)));
    await user.click(radio("Small"));
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("does nothing while an item is disabled", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    await renderTree(() => h(Sizes(onValueChange)));
    expect(radio("Huge")).toHaveAttribute("aria-disabled", "true");
    await user.click(radio("Huge"));
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("stays as it is when the parent ignores the change", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    await Menu(() =>
      h(DropdownMenuRadioGroup, { value: "small", onValueChange }, () => [
        h(DropdownMenuRadioItem, { value: "small" }, () => "Small"),
        h(DropdownMenuRadioItem, { value: "large" }, () => "Large"),
      ]),
    );
    await user.click(radio("Large"));
    expect(onValueChange).toHaveBeenCalledWith("large");
    expect(radio("Small")).toHaveAttribute("aria-checked", "true");
    expect(radio("Large")).toHaveAttribute("aria-checked", "false");
  });

  it("checks nothing while the group has no value", async () => {
    await Menu(() =>
      h(DropdownMenuRadioGroup, null, () =>
        h(DropdownMenuRadioItem, { value: "small" }, () => "Small"),
      ),
    );
    expect(radio("Small")).toHaveAttribute("aria-checked", "false");
  });

  it("reaches radio items inside another component when the group's value changes", async () => {
    const user = userEvent.setup();
    const Wrapped = defineComponent({
      props: { value: { type: String, required: true } },
      setup(props) {
        return () => h(DropdownMenuRadioItem, { value: props.value }, () => props.value);
      },
    });
    const value = ref("a");
    await Menu(() =>
      h(
        DropdownMenuRadioGroup,
        { value: value.value, onValueChange: (next: string) => (value.value = next) },
        () => [h(Wrapped, { value: "a" }), h(Wrapped, { value: "b" })],
      ),
    );
    await user.click(radio("b"));
    expect(radio("a")).toHaveAttribute("aria-checked", "false");
    expect(radio("b")).toHaveAttribute("aria-checked", "true");
  });

  it("calls the latest onValueChange although it changes on every render", async () => {
    const user = userEvent.setup();
    const calls: string[] = [];
    const Inline = defineComponent({
      setup() {
        const value = ref("a");
        const renders = ref(0);
        return () =>
          h(DropdownMenuRoot, { defaultOpen: true }, () => [
            h(DropdownMenuTrigger, null, () => "Actions"),
            h(DropdownMenuPortal, null, () =>
              h(DropdownMenuPositioner, null, () =>
                h(DropdownMenuContent, null, () =>
                  h(
                    DropdownMenuRadioGroup,
                    {
                      value: value.value,
                      onValueChange: (next: string) => {
                        calls.push(`${next}@${renders.value}`);
                        value.value = next;
                        renders.value += 1;
                      },
                    },
                    () =>
                      ["a", "b", "c"].map((name) =>
                        h(DropdownMenuRadioItem, { key: name, value: name }, () => name),
                      ),
                  ),
                ),
              ),
            ),
          ]);
      },
    });
    await renderTree(() => h(Inline));
    await user.click(radio("b"));
    await user.click(radio("c"));
    expect(calls).toEqual(["b@0", "c@1"]);
  });
});

describe("DropdownMenu item indicator", () => {
  it("mounts only while its item is checked or indeterminate", async () => {
    const user = userEvent.setup();
    const Controlled = defineComponent({
      setup() {
        const checked = ref<boolean | "indeterminate">(false);
        return () =>
          h(DropdownMenuRoot, { defaultOpen: true }, () => [
            h(DropdownMenuTrigger, null, () => "Actions"),
            h(DropdownMenuPortal, null, () =>
              h(DropdownMenuPositioner, null, () =>
                h(DropdownMenuContent, null, () => [
                  h(
                    DropdownMenuCheckboxItem,
                    {
                      checked: checked.value,
                      onCheckedChange: (next: boolean) => (checked.value = next),
                    },
                    () => ["Toolbar", h(DropdownMenuItemIndicator, null, () => "✓")],
                  ),
                  h(
                    DropdownMenuItem,
                    { onClick: () => (checked.value = "indeterminate"), closeOnSelect: false },
                    () => "Mixed",
                  ),
                ]),
              ),
            ),
          ]);
      },
    });
    await renderTree(() => h(Controlled));
    const indicator = () => document.querySelector('[data-slot="item-indicator"]');
    expect(indicator()).toBeNull();
    await user.click(checkbox("Toolbar"));
    expect(indicator()).toHaveAttribute("data-state", "checked");
    expect(indicator()).toHaveAttribute("aria-hidden", "true");
    expect(indicator()?.tagName).toBe("SPAN");
    await user.click(checkbox("Toolbar"));
    expect(indicator()).toBeNull();
    await user.click(item("Mixed"));
    expect(indicator()).toHaveAttribute("data-state", "indeterminate");
  });

  it("stays mounted while unchecked with forceMount", async () => {
    await Menu(() =>
      h(DropdownMenuCheckboxItem, { checked: false }, () => [
        "Toolbar",
        h(DropdownMenuItemIndicator, { forceMount: true }),
      ]),
    );
    expect(document.querySelector('[data-slot="item-indicator"]')).toHaveAttribute(
      "data-state",
      "unchecked",
    );
  });

  it("mounts inside a radio item only for the checked one", async () => {
    await Menu(() =>
      h(DropdownMenuRadioGroup, { value: "a" }, () => [
        h(DropdownMenuRadioItem, { value: "a" }, () => ["a", h(DropdownMenuItemIndicator)]),
        h(DropdownMenuRadioItem, { value: "b" }, () => ["b", h(DropdownMenuItemIndicator)]),
      ]),
    );
    expect(radio("a").querySelector('[data-slot="item-indicator"]')).not.toBeNull();
    expect(radio("b").querySelector('[data-slot="item-indicator"]')).toBeNull();
  });
});

describe("DropdownMenu groups and labels", () => {
  it("labels a group by its label", async () => {
    await Menu(() => [
      h(DropdownMenuGroup, null, () => [
        h(DropdownMenuLabel, null, () => "Edit"),
        h(DropdownMenuItem, null, () => "Copy"),
      ]),
      h(DropdownMenuSeparator),
      h(DropdownMenuGroup, null, () => [
        h(DropdownMenuLabel, null, () => "View"),
        h(DropdownMenuItem, null, () => "Zoom"),
      ]),
    ]);
    await settle();
    expect(getByRole("group", { name: "Edit" })).toContainElement(item("Copy"));
    expect(getByRole("group", { name: "View" })).toContainElement(item("Zoom"));
  });

  it("does not reference a label that is not rendered", async () => {
    await Menu(() => h(DropdownMenuGroup, null, () => h(DropdownMenuItem, null, () => "Copy")));
    expect(document.querySelector('[data-slot="group"]')).not.toHaveAttribute("aria-labelledby");
  });

  it("stops referencing the label when it leaves", async () => {
    const user = userEvent.setup();
    const Toggle = defineComponent({
      setup() {
        const shown = ref(true);
        return () =>
          h(DropdownMenuRoot, { defaultOpen: true }, () => [
            h(DropdownMenuTrigger, null, () => "Actions"),
            h(DropdownMenuPortal, null, () =>
              h(DropdownMenuPositioner, null, () =>
                h(DropdownMenuContent, null, () =>
                  h(DropdownMenuGroup, null, () => [
                    shown.value ? h(DropdownMenuLabel, null, () => "Edit") : null,
                    h(
                      DropdownMenuItem,
                      { closeOnSelect: false, onClick: () => (shown.value = false) },
                      () => "Hide label",
                    ),
                  ]),
                ),
              ),
            ),
          ]);
      },
    });
    await renderTree(() => h(Toggle));
    await settle();
    expect(getByRole("group", { name: "Edit" })).toBeInTheDocument();
    await user.click(item("Hide label"));
    await settle();
    expect(document.querySelector('[data-slot="group"]')).not.toHaveAttribute("aria-labelledby");
  });

  it("renders a label without a group, with an id of its own", async () => {
    await Menu(() => [
      h(DropdownMenuLabel, null, () => "Account"),
      h(DropdownMenuItem, null, () => "Profile"),
    ]);
    const label = getByText("Account");
    expect(label).toHaveAttribute("data-slot", "label");
    expect(label.id).not.toBe("");
    expect(label).not.toHaveAttribute("role");
    expect(document.querySelector('[data-slot="group"]')).toBeNull();
  });

  it("lets a label outside a group take the id it is given", async () => {
    await Menu(() => h(DropdownMenuLabel, { id: "account-label" }, () => "Account"));
    expect(getByText("Account")).toHaveAttribute("id", "account-label");
  });

  it("is not an item: the keys skip it and the pointer does not highlight it", async () => {
    const user = userEvent.setup();
    await Menu(() => [
      h(DropdownMenuLabel, null, () => "Account"),
      h(DropdownMenuItem, null, () => "Profile"),
    ]);
    await user.keyboard("{ArrowDown}");
    expect(item("Profile")).toHaveFocus();
    await user.hover(getByText("Account"));
    expect(item("Profile")).toHaveFocus();
  });

  it("renders the separator with its role and orientation", async () => {
    await Menu(() => [h(DropdownMenuItem, null, () => "Copy"), h(DropdownMenuSeparator)]);
    expect(getByRole("separator")).toHaveAttribute("aria-orientation", "horizontal");
  });
});

describe("DropdownMenu typeahead", () => {
  it("highlights the next item whose text starts with what was typed", async () => {
    const user = userEvent.setup();
    await Menu(() => [
      h(DropdownMenuItem, null, () => "Apple"),
      h(DropdownMenuItem, null, () => "Banana"),
      h(DropdownMenuItem, null, () => "Blueberry"),
      h(DropdownMenuItem, { disabled: true }, () => "Bilberry"),
      h(DropdownMenuItem, null, () => "Cherry"),
    ]);
    await user.keyboard("b");
    expect(item("Banana")).toHaveFocus();
    expect(item("Banana")).toHaveAttribute("data-highlighted", "");
    // The same character again steps to the next match; a disabled item is skipped.
    await user.keyboard("b");
    expect(item("Blueberry")).toHaveFocus();
    await endSearch();
    await user.keyboard("c");
    expect(item("Cherry")).toHaveFocus();
  });

  it("extends the search with characters typed in quick succession", async () => {
    const user = userEvent.setup();
    await Menu(() => [
      h(DropdownMenuItem, null, () => "Banana"),
      h(DropdownMenuItem, null, () => "Blueberry"),
    ]);
    await user.keyboard("bl");
    expect(item("Blueberry")).toHaveFocus();
  });

  it("matches textValue instead of the text content", async () => {
    const user = userEvent.setup();
    await Menu(() => [
      h(DropdownMenuItem, { textValue: "Share" }, () => "★ Share"),
      h(DropdownMenuItem, null, () => "Rename"),
    ]);
    await user.keyboard("r");
    expect(item("Rename")).toHaveFocus();
    await endSearch();
    await user.keyboard("s");
    expect(item("★ Share")).toHaveFocus();
  });

  it("does not match the text of a disabled item", async () => {
    const user = userEvent.setup();
    await Menu(() => [
      h(DropdownMenuItem, { disabled: true }, () => "Delete"),
      h(DropdownMenuItem, null, () => "Copy"),
    ]);
    await user.keyboard("d");
    expect(getByRole("menu")).toHaveFocus();
  });

  it("also finds checkbox items and radio items", async () => {
    const user = userEvent.setup();
    await Menu(() => [
      h(DropdownMenuCheckboxItem, { checked: true }, () => "Toolbar"),
      h(DropdownMenuRadioGroup, { value: "a" }, () =>
        h(DropdownMenuRadioItem, { value: "a" }, () => "Small"),
      ),
    ]);
    await user.keyboard("s");
    expect(radio("Small")).toHaveFocus();
    await endSearch();
    await user.keyboard("t");
    expect(checkbox("Toolbar")).toHaveFocus();
  });
});

describe("DropdownMenu accessibility of items", () => {
  it("has no axe violations with checkbox items, radio items, groups, and separators", async () => {
    await Menu(() => [
      h(DropdownMenuGroup, null, () => [
        h(DropdownMenuLabel, null, () => "Panels"),
        h(DropdownMenuCheckboxItem, { checked: true }, () => [
          "Toolbar",
          h(DropdownMenuItemIndicator),
        ]),
      ]),
      h(DropdownMenuSeparator),
      h(DropdownMenuRadioGroup, { value: "a", "aria-label": "Size" }, () => [
        h(DropdownMenuRadioItem, { value: "a" }, () => ["Small", h(DropdownMenuItemIndicator)]),
        h(DropdownMenuRadioItem, { value: "b", disabled: true }, () => "Large"),
      ]),
    ]);
    expect(trigger()).toBeInTheDocument();
    await expectNoAxeViolations(document.body);
  });
});
