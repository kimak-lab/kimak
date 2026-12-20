import {
  connectTooltip,
  createTooltipGroup,
  createTooltipMachine,
  machinePropKeys,
  omitNativeButtonAttrs,
  splitProps,
  trackTooltip,
  type Direction,
  type TooltipAlign,
  type TooltipApi,
  type TooltipGroup,
  type TooltipProps as CoreTooltipProps,
  type TooltipService,
  type TooltipSide,
} from "@kimak/core";
import { tooltipSpec } from "@kimak/spec";
import {
  computed,
  defineComponent,
  h,
  inject,
  provide,
  type InjectionKey,
  type PropType,
  type VNode,
} from "vue";
import { createKimakId } from "../create-id.js";
import { useDirection } from "../direction.js";
import { mergeProps } from "../merge-props.js";
import { normalizeProps, type VuePropTypes } from "../normalize-props.js";
import {
  createPartContext,
  optionalBoolean,
  partProps,
  presencePartProps,
  type PartProps,
  type PresencePartProps,
} from "../part.js";
import { Portal } from "../portal.js";
import { tracked, useMachine } from "../use-machine.js";
import { usePresence } from "../use-presence.js";
import { useTrackWhile } from "../use-track-while.js";

/** Props of {@link TooltipProvider}. */
export interface TooltipProviderProps {
  /**
   * The open delay of the tooltips inside that set none of their own, in ms.
   * @default 700
   */
  openDelay?: number;
  /**
   * The close delay of the tooltips inside that set none of their own, in ms.
   * @default 0
   */
  closeDelay?: number;
  /**
   * How long after a tooltip closed the next one still opens without its open delay, in ms.
   * @default 300
   */
  skipDelay?: number;
}

/** Props of {@link TooltipRoot}: the tooltip machine props. Supports `v-model:open`. */
export interface TooltipRootProps extends Omit<CoreTooltipProps, "group"> {}

/** Props of {@link TooltipTrigger}. Its default tag is `button`. */
export interface TooltipTriggerProps extends PartProps {}

/** Props of {@link TooltipPortal}. */
export interface TooltipPortalProps {
  /**
   * The element to render into.
   * @default document.body
   */
  container?: HTMLElement | null;
}

/** Props of {@link TooltipPositioner}. Its default tag is `div`. */
export interface TooltipPositionerProps extends PresencePartProps {}

/** Props of {@link TooltipContent}. Its default tag is `div`. */
export interface TooltipContentProps extends PresencePartProps {}

/** Props of {@link TooltipArrow}. Its default tag is `div`. */
export interface TooltipArrowProps extends PartProps {}

interface TooltipContext {
  getApi: () => TooltipApi<VuePropTypes>;
  service: TooltipService;
}

const TOOLTIP_MACHINE_KEYS = machinePropKeys(tooltipSpec);

const [provideTooltipContext, useTooltipContext] = createPartContext<TooltipContext>("Tooltip");

// A getter, so a tooltip follows the provider when its options change and a new group replaces
// the old one. Private: the group is not part of the consumer API.
const TooltipGroupKey: InjectionKey<() => TooltipGroup | undefined> = Symbol("kimak-tooltip-group");

/**
 * Reads the tooltip api from inside `TooltipRoot` (`open`, `instant`, `setOpen`, `side`,
 * `align`, and the part prop getters). Returns a getter, so a read in a render function stays
 * reactive.
 *
 * @example
 * ```ts
 * const getTooltip = useTooltip();
 * const label = () => (getTooltip().open ? "Showing" : "Hidden");
 * ```
 */
export function useTooltip(): () => TooltipApi<VuePropTypes> {
  return useTooltipContext().getApi;
}

/**
 * Groups the tooltips below it, usually the whole app or one toolbar. They share their delays,
 * the next tooltip opens at once while one is shown or has just closed (`skipDelay`), and only
 * one is open at a time. A tooltip with its own `openDelay` or `closeDelay` keeps it. Renders no
 * element.
 *
 * Changing a prop creates a new group, which forgets that a tooltip was just shown.
 *
 * @example
 * ```ts
 * h(TooltipProvider, { openDelay: 400 }, () => h(Toolbar));
 * ```
 */
export const TooltipProvider = defineComponent({
  name: "KimakTooltipProvider",
  props: {
    openDelay: Number,
    closeDelay: Number,
    skipDelay: Number,
  },
  setup(props, { slots }) {
    const group = computed(() =>
      createTooltipGroup({
        openDelay: props.openDelay,
        closeDelay: props.closeDelay,
        skipDelay: props.skipDelay,
      }),
    );
    provide(TooltipGroupKey, () => group.value);
    return (): VNode[] | undefined => slots.default?.();
  },
});

/**
 * Owns the tooltip state and provides it to the parts, with the group of the nearest
 * `TooltipProvider`. It renders no element of its own. Supports `v-model:open` next to
 * `onOpenChange`.
 */
export const TooltipRoot = defineComponent({
  name: "KimakTooltipRoot",
  inheritAttrs: false,
  props: {
    id: String,
    ids: Object as PropType<CoreTooltipProps["ids"]>,
    dir: String as PropType<Direction>,
    open: optionalBoolean,
    defaultOpen: optionalBoolean,
    openDelay: Number,
    closeDelay: Number,
    disabled: optionalBoolean,
    side: String as PropType<TooltipSide>,
    align: String as PropType<TooltipAlign>,
    sideOffset: Number,
    collisionPadding: Number,
    closeOnEscape: optionalBoolean,
    closeOnPointerDown: optionalBoolean,
    onOpenChange: Function as PropType<CoreTooltipProps["onOpenChange"]>,
    getRootNode: Function as PropType<CoreTooltipProps["getRootNode"]>,
  },
  emits: {
    "update:open": (_open: boolean) => true,
  },
  setup(props, { slots, emit }) {
    const defaultId = createKimakId();
    const dir = useDirection(() => props.dir);
    const getGroup = inject(TooltipGroupKey, () => undefined);
    const service = useMachine(createTooltipMachine, () => {
      const [machineProps] = splitProps(props, TOOLTIP_MACHINE_KEYS);
      return {
        ...machineProps,
        id: props.id ?? defaultId,
        dir: dir(),
        // Not in the spec: the group is not a consumer prop, so it is passed on explicitly.
        group: getGroup(),
        onOpenChange: (open: boolean) => {
          emit("update:open", open);
          props.onOpenChange?.(open);
        },
      };
    });

    const getApi = () => connectTooltip(tracked(service), normalizeProps);
    provideTooltipContext({ getApi, service });

    return (): VNode[] | undefined => slots.default?.();
  },
});

/**
 * The element the tooltip describes. Hover, focus, and press open and close it. With `as` it
 * composes onto any focusable element and drops the native button attributes (`type`, `name`,
 * `value`, `form`, `disabled`) when that element is not a button.
 *
 * A disabled `<button>` receives no pointer events, so the tooltip would never open. Put the
 * trigger on a wrapper (`as="span"` with `tabindex="0"`) or keep the button focusable with
 * `aria-disabled` instead of `disabled`.
 */
export const TooltipTrigger = defineComponent({
  name: "KimakTooltipTrigger",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    const { getApi } = useTooltipContext();
    return (): VNode => {
      const tag = props.as ?? "button";
      const triggerProps = mergeProps(getApi().getTriggerProps(), attrs);
      return h(
        tag,
        tag === "button" ? triggerProps : omitNativeButtonAttrs(triggerProps),
        slots.default?.(),
      );
    };
  },
});

/**
 * Renders its children into `container` (`document.body` by default), so the tooltip escapes
 * clipping and stacking ancestors. Renders nothing on the server and in the first client render.
 */
export const TooltipPortal = defineComponent({
  name: "KimakTooltipPortal",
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
 * the tooltip effects (positioning, dismissal, scroll, group). It stays mounted while closing
 * until the exit animations of its subtree finish.
 */
export const TooltipPositioner = defineComponent({
  name: "KimakTooltipPositioner",
  inheritAttrs: false,
  props: presencePartProps,
  setup(props, { slots, attrs }) {
    const { getApi, service } = useTooltipContext();
    const presence = usePresence({
      present: () => getApi().open,
      forceMount: () => props.forceMount,
    });

    // Runs while open only. During the exit animation the tooltip is already closed, so it no
    // longer holds its place in the group or listens for Escape.
    useTrackWhile(() => getApi().open, service, trackTooltip);

    return (): VNode | null => {
      if (!presence.mounted.value) return null;
      return h(
        props.as ?? "div",
        mergeProps(getApi().getPositionerProps(), { ref: presence.ref }, attrs),
        slots.default?.(),
      );
    };
  },
});

/**
 * The `role="tooltip"` bubble. The trigger references it with `aria-describedby` while it is
 * open. It is never focusable: keep text in it, not buttons or links. It stays mounted while
 * closing until its exit animation finishes.
 */
export const TooltipContent = defineComponent({
  name: "KimakTooltipContent",
  inheritAttrs: false,
  props: presencePartProps,
  setup(props, { slots, attrs }) {
    const { getApi } = useTooltipContext();
    const presence = usePresence({
      present: () => getApi().open,
      forceMount: () => props.forceMount,
    });
    return (): VNode | null => {
      if (!presence.mounted.value) return null;
      return h(
        props.as ?? "div",
        mergeProps(getApi().getContentProps(), { ref: presence.ref }, attrs),
        slots.default?.(),
      );
    };
  },
});

/**
 * The decorative `aria-hidden` pointer toward the trigger. Place it inside `TooltipContent` and
 * position it with `--kimak-arrow-x` and `--kimak-arrow-y`, which the positioner sets.
 */
export const TooltipArrow = defineComponent({
  name: "KimakTooltipArrow",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    const { getApi } = useTooltipContext();
    return (): VNode =>
      h(props.as ?? "div", mergeProps(getApi().getArrowProps(), attrs), slots.default?.());
  },
});
