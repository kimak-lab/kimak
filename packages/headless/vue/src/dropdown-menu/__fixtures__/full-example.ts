import { defineComponent, h } from "vue";
import {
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
} from "../index.js";

/**
 * A menu that renders every part of the anatomy at once (the arrow beside the content), mounted
 * even while closed. A group with a label holds two checkbox items (checked, indeterminate), a
 * radio group holds a checked and a disabled radio item, and a submenu holds one item. Its
 * attributes go to the root.
 */
export const FullExample = defineComponent({
  name: "DropdownMenuFullExample",
  inheritAttrs: false,
  setup(_props, { attrs }) {
    return () =>
      h(DropdownMenuRoot, attrs, () => [
        h(DropdownMenuTrigger, null, () => "View"),
        h(DropdownMenuPortal, null, () =>
          h(DropdownMenuPositioner, { forceMount: true }, () => [
            h(DropdownMenuContent, { forceMount: true }, () => [
              h(DropdownMenuGroup, null, () => [
                h(DropdownMenuLabel, null, () => "Panels"),
                h(DropdownMenuCheckboxItem, { checked: true }, () => [
                  "Toolbar",
                  h(DropdownMenuItemIndicator, { forceMount: true }),
                ]),
                h(DropdownMenuCheckboxItem, { checked: "indeterminate" }, () => [
                  "Status bar",
                  h(DropdownMenuItemIndicator, { forceMount: true }),
                ]),
              ]),
              h(DropdownMenuSeparator),
              h(DropdownMenuRadioGroup, { value: "small" }, () => [
                h(DropdownMenuRadioItem, { value: "small" }, () => [
                  "Small",
                  h(DropdownMenuItemIndicator, { forceMount: true }),
                ]),
                h(DropdownMenuRadioItem, { value: "large", disabled: true }, () => [
                  "Large",
                  h(DropdownMenuItemIndicator, { forceMount: true }),
                ]),
              ]),
              h(DropdownMenuItem, null, () => [
                "Zoom in",
                h(DropdownMenuShortcut, null, () => "⌘+"),
              ]),
              h(DropdownMenuSub, null, () => [
                h(DropdownMenuSubTrigger, null, () => "Layout"),
                h(DropdownMenuPortal, null, () =>
                  h(DropdownMenuSubPositioner, { forceMount: true }, () =>
                    h(DropdownMenuSubContent, { forceMount: true }, () =>
                      h(DropdownMenuItem, null, () => "Grid"),
                    ),
                  ),
                ),
              ]),
            ]),
            h(DropdownMenuArrow),
          ]),
        ),
      ]);
  },
});
