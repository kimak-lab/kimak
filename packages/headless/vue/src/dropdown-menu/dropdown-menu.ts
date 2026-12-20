import {
  createDropdownMenuMachine,
  dropdownMenuVariant,
  machinePropKeys,
  omitNativeButtonAttrs,
  splitProps,
  type Direction,
  type DropdownMenuProps as CoreDropdownMenuProps,
  type DropdownMenuSide,
  type DropdownMenuVariant,
} from "@kimak/core";
import { dropdownMenuSpec, type DropdownMenuTriggerProps as SpecTriggerProps } from "@kimak/spec";
import { defineComponent, h, type PropType, type VNode } from "vue";
import { createKimakId } from "../create-id.js";
import { useDirection } from "../direction.js";
import { mergeProps } from "../merge-props.js";
import {
  optionalBoolean,
  partProps,
  presencePartProps,
  type PartProps,
  type PresencePartProps,
} from "../part.js";
import { Portal } from "../portal.js";
import { SlotBoundary } from "../slot-boundary.js";
import { useMachine } from "../use-machine.js";
import { usePresence } from "../use-presence.js";
import { provideDropdownMenuContext, useDropdownMenuContext } from "./context.js";
import { useShellApi, useTrackDropdownMenu } from "./use-dropdown-menu-api.js";

/**
 * Props of {@link DropdownMenuRoot}: the dropdown menu machine props (`open`, `modal`, `side`,
 * …) and the variant. Supports `v-model:open`.
 */
export interface DropdownMenuRootProps extends Omit<CoreDropdownMenuProps, "parent"> {
  /**
   * What a component built on the dropdown menu changes: the anatomy its parts are emitted under
   * and the defaults of the behavior props. The parts, and the submenus under the root, read it
   * from here. It is not a machine prop; keep the object stable.
   * @default dropdownMenuVariant
   */
  variant?: DropdownMenuVariant;
}

/** Props of {@link DropdownMenuTrigger}: `disabled` and the host tag. Its default tag is `button`. */
export interface DropdownMenuTriggerProps extends PartProps, SpecTriggerProps {}

/** Props of {@link DropdownMenuPortal}. */
export interface DropdownMenuPortalProps {
  /**
   * The element to render into.
   * @default document.body
   */
  container?: HTMLElement | null;
}

/** Props of {@link DropdownMenuPositioner}. Its default tag is `div`. */
export interface DropdownMenuPositionerProps extends PresencePartProps {}

/** Props of {@link DropdownMenuContent}. Its default tag is `div`. */
export interface DropdownMenuContentProps extends PresencePartProps {}

/** Props of {@link DropdownMenuArrow}. Its default tag is `div`. */
export interface DropdownMenuArrowProps extends PartProps {}

const DROPDOWN_MENU_MACHINE_KEYS = machinePropKeys(dropdownMenuSpec);

/**
 * Runs the dropdown menu machine and provides it, with its variant, to the parts. Renders no
 * element and does not follow the snapshot, so it does not re-render when the menu opens or
 * closes or when the highlight moves; the parts do. A `DropdownMenuSub` inside creates the
 * machine of a submenu. Supports `v-model:open` next to `onOpenChange`.
 */
export const DropdownMenuRoot = defineComponent({
  name: "KimakDropdownMenuRoot",
  inheritAttrs: false,
  props: {
    id: String,
    ids: Object as PropType<CoreDropdownMenuProps["ids"]>,
    variant: {
      type: Object as PropType<DropdownMenuVariant>,
      default: () => dropdownMenuVariant,
    },
    dir: String as PropType<Direction>,
    open: optionalBoolean,
    defaultOpen: optionalBoolean,
    modal: optionalBoolean,
    side: String as PropType<DropdownMenuSide>,
    align: String as PropType<CoreDropdownMenuProps["align"]>,
    sideOffset: Number,
    alignOffset: Number,
    collisionPadding: Number,
    loopFocus: optionalBoolean,
    closeOnEscape: optionalBoolean,
    closeOnInteractOutside: optionalBoolean,
    onOpenChange: Function as PropType<CoreDropdownMenuProps["onOpenChange"]>,
    getRootNode: Function as PropType<CoreDropdownMenuProps["getRootNode"]>,
  },
  emits: {
    "update:open": (_open: boolean) => true,
  },
  setup(props, { slots, emit }) {
    const defaultId = createKimakId();
    const dir = useDirection(() => props.dir);
    const service = useMachine(createDropdownMenuMachine, () => {
      const [machineProps] = splitProps(props, DROPDOWN_MENU_MACHINE_KEYS);
      return {
        ...machineProps,
        id: props.id ?? defaultId,
        dir: dir(),
        onOpenChange: (open: boolean) => {
          emit("update:open", open);
          props.onOpenChange?.(open);
        },
      };
    });

    // `variant` is not in `DROPDOWN_MENU_MACHINE_KEYS`, so it never reaches the machine.
    provideDropdownMenuContext({ service, getVariant: () => props.variant });

    return (): VNode[] | undefined => slots.default?.();
  },
});

/**
 * The button that opens the menu and anchors it. Enter, Space, and the arrow keys open it from
 * the keyboard. With `disabled` it leaves the tab order and does not open the menu. With `as` it
 * composes onto any focusable element and drops the native button attributes (`type`, `name`,
 * `value`, `form`, `disabled`) when that element is not a button.
 */
export const DropdownMenuTrigger = defineComponent({
  name: "KimakDropdownMenuTrigger",
  inheritAttrs: false,
  props: {
    ...partProps,
    disabled: optionalBoolean,
  },
  setup(props, { slots, attrs }) {
    const getApi = useShellApi(useDropdownMenuContext());
    return (): VNode => {
      const tag = props.as ?? "button";
      const triggerProps = mergeProps(
        getApi().getTriggerProps({ disabled: props.disabled }),
        attrs,
      );
      return h(
        tag,
        tag === "button" ? triggerProps : omitNativeButtonAttrs(triggerProps),
        slots.default?.(),
      );
    };
  },
});

/**
 * Renders its children into `container` (`document.body` by default), so the menu escapes
 * clipping and stacking ancestors. Renders nothing on the server and in the first client render.
 */
export const DropdownMenuPortal = defineComponent({
  name: "KimakDropdownMenuPortal",
  props: {
    container: {
      type: Object as PropType<HTMLElement | null>,
      default: null,
    },
  },
  setup(props, { slots }) {
    return (): VNode => h(Portal, { container: props.container }, slots);
  },
});

/**
 * The fixed-position wrapper that places the content next to the trigger. While open it runs
 * the dropdown menu effects (positioning, dismissal, focus, and for a modal menu the scroll lock
 * and the inert page); it stays mounted while closing until the exit animations of its subtree
 * finish.
 *
 * Its slot sits behind a slot boundary: the positioner re-renders when the menu is measured, and
 * that must not recreate the content and every item inside it.
 */
export const DropdownMenuPositioner = defineComponent({
  name: "KimakDropdownMenuPositioner",
  inheritAttrs: false,
  props: presencePartProps,
  setup(props, { slots, attrs }) {
    const context = useDropdownMenuContext();
    const getApi = useShellApi(context);
    const presence = usePresence({
      present: () => getApi().open,
      forceMount: () => props.forceMount,
    });
    useTrackDropdownMenu(context.service, () => getApi().open, context.getVariant);

    return (): VNode | null => {
      if (!presence.mounted.value) return null;
      const content = slots.default;
      return h(
        props.as ?? "div",
        mergeProps(getApi().getPositionerProps(), { ref: presence.ref }, attrs),
        content ? h(SlotBoundary, { content }) : undefined,
      );
    };
  },
});

/**
 * The `role="menu"` panel, labelled by the trigger. Its handlers move the highlight with the
 * arrow keys, Home, End, and typeahead, activate the highlighted item, and close the menu on
 * Tab. It stays mounted while closing until its exit animation finishes.
 *
 * Its items sit behind a slot boundary: the content re-renders when the menu is measured, and
 * that must not re-render every item.
 */
export const DropdownMenuContent = defineComponent({
  name: "KimakDropdownMenuContent",
  inheritAttrs: false,
  props: presencePartProps,
  setup(props, { slots, attrs }) {
    const getApi = useShellApi(useDropdownMenuContext());
    const presence = usePresence({
      present: () => getApi().open,
      forceMount: () => props.forceMount,
    });

    return (): VNode | null => {
      if (!presence.mounted.value) return null;
      const content = slots.default;
      return h(
        props.as ?? "div",
        mergeProps(getApi().getContentProps(), { ref: presence.ref }, attrs),
        content ? h(SlotBoundary, { content }) : undefined,
      );
    };
  },
});

/**
 * The decorative `aria-hidden` pointer toward the trigger. Place it inside the positioner, next
 * to the content and not inside it: the content scrolls, and an arrow inside it would be
 * clipped. Core measures it and exposes `--kimak-arrow-x` and `--kimak-arrow-y` on the
 * positioner.
 */
export const DropdownMenuArrow = defineComponent({
  name: "KimakDropdownMenuArrow",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    const getApi = useShellApi(useDropdownMenuContext());
    return (): VNode =>
      h(props.as ?? "div", mergeProps(getApi().getArrowProps(), attrs), slots.default?.());
  },
});
