import {
  connectHoverCard,
  createHoverCardMachine,
  machinePropKeys,
  splitProps,
  trackHoverCard,
  type Direction,
  type HoverCardAlign,
  type HoverCardApi,
  type HoverCardProps as CoreHoverCardProps,
  type HoverCardService,
  type HoverCardSide,
} from "@kimak/core";
import { hoverCardSpec } from "@kimak/spec";
import { defineComponent, h, type PropType, type VNode } from "vue";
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

/** Props of {@link HoverCardRoot}: the hover card machine props. Supports `v-model:open`. */
export interface HoverCardRootProps extends CoreHoverCardProps {}

/** Props of {@link HoverCardTrigger}. Its default tag is `a`. */
export interface HoverCardTriggerProps extends PartProps {}

/** Props of {@link HoverCardPortal}. */
export interface HoverCardPortalProps {
  /**
   * The element to render into.
   * @default document.body
   */
  container?: HTMLElement | null;
}

/** Props of {@link HoverCardPositioner}. Its default tag is `div`. */
export interface HoverCardPositionerProps extends PresencePartProps {}

/** Props of {@link HoverCardContent}. Its default tag is `div`. */
export interface HoverCardContentProps extends PresencePartProps {}

/** Props of {@link HoverCardArrow}. Its default tag is `div`. */
export interface HoverCardArrowProps extends PartProps {}

interface HoverCardContext {
  getApi: () => HoverCardApi<VuePropTypes>;
  service: HoverCardService;
}

const HOVER_CARD_MACHINE_KEYS = machinePropKeys(hoverCardSpec);

const [provideHoverCardContext, useHoverCardContext] =
  createPartContext<HoverCardContext>("HoverCard");

/**
 * Reads the hover card api from inside `HoverCardRoot` (`open`, `setOpen`, `side`, `align`, and
 * the part prop getters). Returns a getter, so a read in a render function stays reactive.
 *
 * @example
 * ```ts
 * const getHoverCard = useHoverCard();
 * const label = () => (getHoverCard().open ? "Showing" : "Hidden");
 * ```
 */
export function useHoverCard(): () => HoverCardApi<VuePropTypes> {
  return useHoverCardContext().getApi;
}

/**
 * Owns the hover card state and provides it to the parts. It renders no element of its own.
 * Supports `v-model:open` next to `onOpenChange`.
 */
export const HoverCardRoot = defineComponent({
  name: "KimakHoverCardRoot",
  inheritAttrs: false,
  props: {
    id: String,
    ids: Object as PropType<CoreHoverCardProps["ids"]>,
    dir: String as PropType<Direction>,
    open: optionalBoolean,
    defaultOpen: optionalBoolean,
    openDelay: Number,
    closeDelay: Number,
    disabled: optionalBoolean,
    side: String as PropType<HoverCardSide>,
    align: String as PropType<HoverCardAlign>,
    sideOffset: Number,
    collisionPadding: Number,
    closeOnEscape: optionalBoolean,
    onOpenChange: Function as PropType<CoreHoverCardProps["onOpenChange"]>,
    getRootNode: Function as PropType<CoreHoverCardProps["getRootNode"]>,
  },
  emits: {
    "update:open": (_open: boolean) => true,
  },
  setup(props, { slots, emit }) {
    const defaultId = createKimakId();
    const dir = useDirection(() => props.dir);
    const service = useMachine(createHoverCardMachine, () => {
      const [machineProps] = splitProps(props, HOVER_CARD_MACHINE_KEYS);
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

    // `tracked(service)` returns the same service object, which matters here: core keeps the
    // hover controller in a map keyed by the service, and `trackHoverCard` receives the plain one.
    const getApi = () => connectHoverCard(tracked(service), normalizeProps);
    provideHoverCardContext({ getApi, service });

    return (): VNode[] | undefined => slots.default?.();
  },
});

/**
 * The link the hover card previews. Hover and keyboard focus open the card after the open delay,
 * and it closes once the pointer and focus have left both the trigger and the card. The trigger
 * keeps the semantics of a link: a hover card adds no ARIA to it, and everything in the card must
 * also be reachable by following the link. With `as` it composes onto any focusable element.
 */
export const HoverCardTrigger = defineComponent({
  name: "KimakHoverCardTrigger",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    const { getApi } = useHoverCardContext();
    return (): VNode =>
      h(props.as ?? "a", mergeProps(getApi().getTriggerProps(), attrs), slots.default?.());
  },
});

/**
 * Renders its children into `container` (`document.body` by default), so the card escapes
 * clipping and stacking ancestors. Renders nothing on the server and in the first client render.
 */
export const HoverCardPortal = defineComponent({
  name: "KimakHoverCardPortal",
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
 * the hover card effects (positioning, dismissal, scroll, focus inside the content). It stays
 * mounted while closing until the exit animations of its subtree finish.
 */
export const HoverCardPositioner = defineComponent({
  name: "KimakHoverCardPositioner",
  inheritAttrs: false,
  props: presencePartProps,
  setup(props, { slots, attrs }) {
    const { getApi, service } = useHoverCardContext();
    const presence = usePresence({
      present: () => getApi().open,
      forceMount: () => props.forceMount,
    });

    // Runs while open only. During the exit animation the card is already closed, so it no
    // longer listens for Escape.
    useTrackWhile(() => getApi().open, service, trackHoverCard);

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
 * The card. It has no role and is not announced. It can hold links and text: the card stays
 * open while the pointer is on it or focus is inside it, and its text can be selected. It stays
 * mounted while closing until its exit animation finishes.
 */
export const HoverCardContent = defineComponent({
  name: "KimakHoverCardContent",
  inheritAttrs: false,
  props: presencePartProps,
  setup(props, { slots, attrs }) {
    const { getApi } = useHoverCardContext();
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
 * The decorative `aria-hidden` pointer toward the trigger. Place it inside `HoverCardContent` and
 * position it with `--kimak-arrow-x` and `--kimak-arrow-y`, which the positioner sets.
 */
export const HoverCardArrow = defineComponent({
  name: "KimakHoverCardArrow",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    const { getApi } = useHoverCardContext();
    return (): VNode =>
      h(props.as ?? "div", mergeProps(getApi().getArrowProps(), attrs), slots.default?.());
  },
});
