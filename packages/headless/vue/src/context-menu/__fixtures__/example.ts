import { defineComponent, h, type PropType, type VNodeChild } from "vue";
import {
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuPortal,
  ContextMenuPositioner,
  ContextMenuRoot,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubPositioner,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
  type ContextMenuSubProps,
} from "../index.js";

/**
 * An area with a context menu: three items (the second disabled), a separator, a submenu with
 * three items (the second disabled), and a last item, followed by a button outside the area.
 * Every attribute and listener it does not declare goes to the root, so its props are the root's.
 *
 * - `onAction` is called with the name of the item the user activated.
 * - `subProps` are the props of the "More" submenu.
 * - `areaProps` are the props of the area.
 * - `forceMount` keeps the positioners and contents mounted while closed.
 * - `inside` renders inside the area, after its text.
 * - `extra` renders inside the menu content after the last item.
 */
export const Example = defineComponent({
  name: "ContextMenuExample",
  inheritAttrs: false,
  props: {
    onAction: Function as PropType<(name: string) => void>,
    subProps: Object as PropType<Omit<ContextMenuSubProps, "children"> & Record<string, unknown>>,
    areaProps: Object as PropType<Record<string, unknown>>,
    forceMount: { type: Boolean, default: undefined },
    inside: Function as PropType<() => VNodeChild>,
    extra: Function as PropType<() => VNodeChild>,
  },
  setup(props, { attrs }) {
    const act = (name: string) => () => props.onAction?.(name);
    return () => [
      h(ContextMenuRoot, attrs, () => [
        h(ContextMenuTrigger, props.areaProps, () => ["Right click here", props.inside?.()]),
        h(ContextMenuPortal, null, () =>
          h(ContextMenuPositioner, { forceMount: props.forceMount }, () =>
            h(ContextMenuContent, { "aria-label": "Actions", forceMount: props.forceMount }, () => [
              h(ContextMenuItem, { onClick: act("copy") }, () => "Copy"),
              h(ContextMenuItem, { disabled: true, onClick: act("cut") }, () => "Cut"),
              h(ContextMenuItem, { onClick: act("paste") }, () => "Paste"),
              h(ContextMenuSeparator),
              h(ContextMenuSub, props.subProps, () => [
                h(ContextMenuSubTrigger, null, () => "More"),
                h(ContextMenuPortal, null, () =>
                  h(ContextMenuSubPositioner, { forceMount: props.forceMount }, () =>
                    h(ContextMenuSubContent, { forceMount: props.forceMount }, () => [
                      h(ContextMenuItem, { onClick: act("save-as") }, () => "Save as"),
                      h(
                        ContextMenuItem,
                        { disabled: true, onClick: act("export") },
                        () => "Export",
                      ),
                      h(ContextMenuItem, { onClick: act("print") }, () => "Print"),
                    ]),
                  ),
                ),
              ]),
              h(ContextMenuItem, { onClick: act("delete") }, () => "Delete"),
              props.extra?.(),
            ]),
          ),
        ),
      ]),
      h("button", { type: "button" }, "Outside"),
    ];
  },
});

/** The area of {@link Example}. */
export const area = (): HTMLElement =>
  document.querySelector<HTMLElement>('[data-slot="trigger"]')!;
