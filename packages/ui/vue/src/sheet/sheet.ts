import { mergeProps } from "@kimak/headless-vue";
import {
  SheetClose,
  SheetContent as SheetContentPart,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetOverlay,
  SheetPortal,
  SheetRoot,
  SheetTitle,
  SheetTrigger,
  type SheetOverlayProps,
} from "@kimak/headless-vue/sheet";
import { defineComponent, h, type PropType, type VNode } from "vue";
import { sheetContentAttrs, type SheetSide } from "./sheet-attrs.js";

export type { SheetRootProps as SheetProps } from "@kimak/headless-vue/sheet";

/** Props of {@link SheetContent}. Other attributes go to the content element. */
export interface SheetContentProps {
  /**
   * The screen edge the sheet is attached to, written as `data-side`. The sides are physical:
   * `right` stays on the right in right-to-left text. A `data-side` attribute passed directly
   * wins.
   * @default "right"
   */
  side?: SheetSide;
  /**
   * Renders a close button in the corner of the content. It is empty, so the recipe draws a
   * cross in it, and its accessible name is `closeLabel`.
   * @default true
   */
  showCloseButton?: boolean;
  /**
   * The accessible name of the corner close button.
   * @default "Close"
   */
  closeLabel?: string;
  /**
   * The portal target.
   * @default document.body
   */
  container?: HTMLElement | null;
  /** Props forwarded to the backdrop element, which a non-modal sheet does not render. */
  overlayProps?: Omit<SheetOverlayProps, "forceMount"> & Record<string, unknown>;
  /**
   * Keep the overlay and the content mounted while closed.
   * @default false
   */
  forceMount?: boolean;
  /**
   * Host tag of the content element.
   * @default "div"
   */
  as?: string;
}

/**
 * The sheet panel with its plumbing: a portal, the overlay, the `role="dialog"` content fixed to
 * `side`, and a close button in the corner after the children. The overlay renders only while the
 * sheet is modal. Attributes other than the props listed go to the content.
 */
export const SheetContent = defineComponent({
  name: "KimakSheetContentSugar",
  inheritAttrs: false,
  props: {
    side: String as PropType<SheetSide | undefined>,
    showCloseButton: { type: Boolean, default: true },
    closeLabel: { type: String, default: "Close" },
    container: { type: Object as PropType<HTMLElement | null>, default: null },
    overlayProps: Object as PropType<SheetContentProps["overlayProps"]>,
    forceMount: { type: Boolean as PropType<boolean | undefined>, default: undefined },
    as: String,
  },
  setup(props, { slots, attrs }) {
    return (): VNode =>
      h(SheetPortal, { container: props.container }, () => [
        h(SheetOverlay, { forceMount: props.forceMount, ...props.overlayProps }),
        h(
          SheetContentPart,
          {
            // The look first, so a `data-side` passed directly wins.
            ...mergeProps(sheetContentAttrs({ side: props.side }), attrs),
            as: props.as,
            forceMount: props.forceMount,
          },
          () => [
            slots.default?.(),
            props.showCloseButton ? h(SheetClose, { "aria-label": props.closeLabel }) : null,
          ],
        ),
      ]);
  },
});

/**
 * The sheet root: owns the open state and provides it to the parts. Supports `v-model:open`. A
 * copy of the headless `SheetRoot`, so the static members below do not leak onto the headless
 * component.
 *
 * The flat parts (`SheetTrigger`, `SheetContent`, …) are the primary API; `Sheet.Trigger` and
 * the other static members are the same components.
 *
 * @example
 * ```ts
 * h(Sheet, null, () => [
 *   h(SheetTrigger, null, () => "Open filters"),
 *   h(SheetContent, { side: "left" }, () => [
 *     h(SheetHeader, null, () => [
 *       h(SheetTitle, null, () => "Filters"),
 *       h(SheetDescription, null, () => "Narrow the results."),
 *     ]),
 *     h(SheetFooter, null, () => h(SheetClose, null, () => "Done")),
 *   ]),
 * ]);
 * ```
 */
export const Sheet = Object.assign({ ...SheetRoot, name: "KimakSheet" } as typeof SheetRoot, {
  Root: SheetRoot,
  Trigger: SheetTrigger,
  Content: SheetContent,
  Header: SheetHeader,
  Footer: SheetFooter,
  Title: SheetTitle,
  Description: SheetDescription,
  Close: SheetClose,
});

export { SheetClose, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger };
