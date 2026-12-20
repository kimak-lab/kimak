import { defineComponent, h } from "vue";
import {
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuItemIndicator,
  ContextMenuLabel,
  ContextMenuPortal,
  ContextMenuPositioner,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuRoot,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubPositioner,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "../index.js";

/**
 * A menu that renders every part of the anatomy at once, mounted even while closed. A group with
 * a label holds two checkbox items (checked, indeterminate), a radio group holds a checked and a
 * disabled radio item, and a submenu holds one item. Its attributes go to the root.
 */
export const FullExample = defineComponent({
  name: "ContextMenuFullExample",
  inheritAttrs: false,
  setup(_props, { attrs }) {
    return () =>
      h(ContextMenuRoot, attrs, () => [
        h(ContextMenuTrigger, null, () => "Canvas"),
        h(ContextMenuPortal, null, () =>
          h(ContextMenuPositioner, { forceMount: true }, () =>
            h(ContextMenuContent, { "aria-label": "View", forceMount: true }, () => [
              h(ContextMenuGroup, null, () => [
                h(ContextMenuLabel, null, () => "Panels"),
                h(ContextMenuCheckboxItem, { checked: true }, () => [
                  "Toolbar",
                  h(ContextMenuItemIndicator, { forceMount: true }),
                ]),
                h(ContextMenuCheckboxItem, { checked: "indeterminate" }, () => [
                  "Status bar",
                  h(ContextMenuItemIndicator, { forceMount: true }),
                ]),
              ]),
              h(ContextMenuSeparator),
              h(ContextMenuRadioGroup, { value: "small" }, () => [
                h(ContextMenuRadioItem, { value: "small" }, () => [
                  "Small",
                  h(ContextMenuItemIndicator, { forceMount: true }),
                ]),
                h(ContextMenuRadioItem, { value: "large", disabled: true }, () => [
                  "Large",
                  h(ContextMenuItemIndicator, { forceMount: true }),
                ]),
              ]),
              h(ContextMenuItem, null, () => ["Zoom in", h(ContextMenuShortcut, null, () => "⌘+")]),
              h(ContextMenuSub, null, () => [
                h(ContextMenuSubTrigger, null, () => "Layout"),
                h(ContextMenuPortal, null, () =>
                  h(ContextMenuSubPositioner, { forceMount: true }, () =>
                    h(ContextMenuSubContent, { forceMount: true }, () =>
                      h(ContextMenuItem, null, () => "Grid"),
                    ),
                  ),
                ),
              ]),
            ]),
          ),
        ),
      ]);
  },
});
