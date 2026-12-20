import { defineComponent, h, type PropType, type VNodeChild } from "vue";
import {
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuPositioner,
  DropdownMenuRoot,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubPositioner,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  type DropdownMenuSubProps,
} from "../index.js";

/**
 * A menu with a trigger, three items (the second disabled), a separator, a submenu with three
 * items (the second disabled), and a last item, followed by a button outside the menu. Every
 * attribute and listener it does not declare goes to the root, so its props are the root's.
 *
 * - `onAction` is called with the name of the item the user activated.
 * - `subProps` are the props of the "More" submenu.
 * - `forceMount` keeps the positioners and contents mounted while closed.
 * - `extra` renders inside the menu content after the last item.
 */
export const Example = defineComponent({
  name: "DropdownMenuExample",
  inheritAttrs: false,
  props: {
    onAction: Function as PropType<(name: string) => void>,
    subProps: Object as PropType<Omit<DropdownMenuSubProps, "children"> & Record<string, unknown>>,
    forceMount: { type: Boolean, default: undefined },
    extra: Function as PropType<() => VNodeChild>,
  },
  setup(props, { attrs }) {
    const act = (name: string) => () => props.onAction?.(name);
    return () => [
      h(DropdownMenuRoot, attrs, () => [
        h(DropdownMenuTrigger, null, () => "Actions"),
        h(DropdownMenuPortal, null, () =>
          h(DropdownMenuPositioner, { forceMount: props.forceMount }, () =>
            h(DropdownMenuContent, { forceMount: props.forceMount }, () => [
              h(DropdownMenuItem, { onClick: act("copy") }, () => "Copy"),
              h(DropdownMenuItem, { disabled: true, onClick: act("cut") }, () => "Cut"),
              h(DropdownMenuItem, { onClick: act("paste") }, () => "Paste"),
              h(DropdownMenuSeparator),
              h(DropdownMenuSub, props.subProps, () => [
                h(DropdownMenuSubTrigger, null, () => "More"),
                h(DropdownMenuPortal, null, () =>
                  h(DropdownMenuSubPositioner, { forceMount: props.forceMount }, () =>
                    h(DropdownMenuSubContent, { forceMount: props.forceMount }, () => [
                      h(DropdownMenuItem, { onClick: act("save-as") }, () => "Save as"),
                      h(
                        DropdownMenuItem,
                        { disabled: true, onClick: act("export") },
                        () => "Export",
                      ),
                      h(DropdownMenuItem, { onClick: act("print") }, () => "Print"),
                    ]),
                  ),
                ),
              ]),
              h(DropdownMenuItem, { onClick: act("delete") }, () => "Delete"),
              props.extra?.(),
            ]),
          ),
        ),
      ]),
      h("button", { type: "button" }, "Outside"),
    ];
  },
});
