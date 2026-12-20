import { defineComponent, h, type PropType } from "vue";
import {
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuPositioner,
  DropdownMenuRoot,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubPositioner,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  type DropdownMenuSubProps,
} from "../index.js";

type SubProps = Omit<DropdownMenuSubProps, "children"> & Record<string, unknown>;

/**
 * A menu with two sibling submenus ("More" and "Share") and, inside "More", a second level
 * ("Export"):
 *
 * - Actions: Copy, More, Share, Delete
 * - More: Save as, Export, Print
 * - Export: PDF, PNG
 * - Share: Email
 *
 * Every attribute and listener it does not declare goes to the root.
 *
 * - `onAction` is called with the name of the item the user activated.
 * - `moreProps` and `exportProps` are the props of the "More" and "Export" submenus.
 * - `shareDisabled` disables the "Share" sub trigger.
 */
export const NestedExample = defineComponent({
  name: "DropdownMenuNestedExample",
  inheritAttrs: false,
  props: {
    onAction: Function as PropType<(name: string) => void>,
    moreProps: Object as PropType<SubProps>,
    exportProps: Object as PropType<SubProps>,
    shareDisabled: { type: Boolean, default: undefined },
  },
  setup(props, { attrs }) {
    const act = (name: string) => () => props.onAction?.(name);
    return () => [
      h(DropdownMenuRoot, attrs, () => [
        h(DropdownMenuTrigger, null, () => "Actions"),
        h(DropdownMenuPortal, null, () =>
          h(DropdownMenuPositioner, null, () =>
            h(DropdownMenuContent, null, () => [
              h(DropdownMenuItem, { onClick: act("copy") }, () => "Copy"),
              h(DropdownMenuSub, props.moreProps, () => [
                h(DropdownMenuSubTrigger, null, () => "More"),
                h(DropdownMenuPortal, null, () =>
                  h(DropdownMenuSubPositioner, null, () =>
                    h(DropdownMenuSubContent, null, () => [
                      h(DropdownMenuItem, { onClick: act("save-as") }, () => "Save as"),
                      h(DropdownMenuSub, props.exportProps, () => [
                        h(DropdownMenuSubTrigger, null, () => "Export"),
                        h(DropdownMenuPortal, null, () =>
                          h(DropdownMenuSubPositioner, null, () =>
                            h(DropdownMenuSubContent, null, () => [
                              h(DropdownMenuItem, { onClick: act("pdf") }, () => "PDF"),
                              h(DropdownMenuItem, { onClick: act("png") }, () => "PNG"),
                            ]),
                          ),
                        ),
                      ]),
                      h(DropdownMenuItem, { onClick: act("print") }, () => "Print"),
                    ]),
                  ),
                ),
              ]),
              h(DropdownMenuSub, null, () => [
                h(DropdownMenuSubTrigger, { disabled: props.shareDisabled }, () => "Share"),
                h(DropdownMenuPortal, null, () =>
                  h(DropdownMenuSubPositioner, null, () =>
                    h(DropdownMenuSubContent, null, () =>
                      h(DropdownMenuItem, { onClick: act("email") }, () => "Email"),
                    ),
                  ),
                ),
              ]),
              h(DropdownMenuItem, { onClick: act("delete") }, () => "Delete"),
            ]),
          ),
        ),
      ]),
      h("button", { type: "button" }, "Outside"),
    ];
  },
});
