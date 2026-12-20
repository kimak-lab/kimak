import {
  connectPopover,
  createPopoverMachine,
  machinePropKeys,
  splitProps,
  trackPopover,
  type Direction,
  type PopoverAlign,
  type PopoverApi,
  type PopoverProps as CorePopoverProps,
  type PopoverService,
  type PopoverSide,
} from "@kimak/core";
import { popoverSpec } from "@kimak/spec";
import { defineComponent, h, type PropType, type VNode } from "vue";
import { mergeProps } from "../merge-props.js";
import { createKimakId } from "../create-id.js";
import { useDirection } from "../direction.js";
import { normalizeProps, type VuePropTypes } from "../normalize-props.js";
import {
  createPartContext,
  optionalBoolean,
  partProps,
  presencePartProps,
  type PartProps,
  type PresencePartProps,
} from "../part.js";
import { tracked, useMachine } from "../use-machine.js";
import { usePresence } from "../use-presence.js";
import { useTrackWhile } from "../use-track-while.js";

/** Props of {@link PopoverRoot}: the popover machine props. Supports `v-model:open`. */
export interface PopoverRootProps extends CorePopoverProps {}

/** Props of {@link PopoverTrigger}. Its default tag is `button`. */
export interface PopoverTriggerProps extends PartProps {}

/** Props of {@link PopoverPositioner}. Its default tag is `div`. */
export interface PopoverPositionerProps extends PresencePartProps {}

/** Props of {@link PopoverContent}. Its default tag is `div`. */
export interface PopoverContentProps extends PresencePartProps {}

/** Props of {@link PopoverTitle}. Its default tag is `h2`. */
export interface PopoverTitleProps extends PartProps {}

/** Props of {@link PopoverDescription}. Its default tag is `p`. */
export interface PopoverDescriptionProps extends PartProps {}

/** Props of {@link PopoverClose}. Its default tag is `button`. */
export interface PopoverCloseProps extends PartProps {}

interface PopoverContext {
  getApi: () => PopoverApi<VuePropTypes>;
  service: PopoverService;
}

const POPOVER_MACHINE_KEYS = machinePropKeys(popoverSpec);

const [providePopoverContext, usePopoverContext] = createPartContext<PopoverContext>("Popover");

/**
 * Reads the popover api from inside `PopoverRoot`, for example to close the
 * popover from custom content. Returns a getter, so a read in a render
 * function stays reactive.
 *
 * @example
 * ```ts
 * const getPopover = usePopover();
 * const close = () => getPopover().setOpen(false);
 * ```
 */
export function usePopover(): () => PopoverApi<VuePropTypes> {
  return usePopoverContext().getApi;
}

/**
 * Owns the popover state and provides it to the parts. It renders no element
 * of its own. Supports `v-model:open` next to `onOpenChange`.
 */
export const PopoverRoot = defineComponent({
  name: "KimakPopoverRoot",
  inheritAttrs: false,
  props: {
    id: String,
    ids: Object as PropType<CorePopoverProps["ids"]>,
    dir: String as PropType<Direction>,
    open: optionalBoolean,
    defaultOpen: optionalBoolean,
    side: String as PropType<PopoverSide>,
    align: String as PropType<PopoverAlign>,
    sideOffset: Number,
    collisionPadding: Number,
    closeOnEscape: optionalBoolean,
    closeOnInteractOutside: optionalBoolean,
    onOpenChange: Function as PropType<CorePopoverProps["onOpenChange"]>,
    getRootNode: Function as PropType<CorePopoverProps["getRootNode"]>,
  },
  emits: {
    "update:open": (_open: boolean) => true,
  },
  setup(props, { slots, emit }) {
    const defaultId = createKimakId();
    const dir = useDirection(() => props.dir);
    const service = useMachine(createPopoverMachine, () => {
      const [machineProps] = splitProps(props, POPOVER_MACHINE_KEYS);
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

    const getApi = () => connectPopover(tracked(service), normalizeProps);
    providePopoverContext({ getApi, service });

    return (): VNode[] | undefined => slots.default?.();
  },
});

/** The button that toggles the popover. The popover positions itself against it. */
export const PopoverTrigger = defineComponent({
  name: "KimakPopoverTrigger",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    const { getApi } = usePopoverContext();
    return (): VNode =>
      h(props.as ?? "button", mergeProps(getApi().getTriggerProps(), attrs), slots.default?.());
  },
});

/**
 * The fixed-position wrapper that places the content next to the trigger.
 * Mounted while open and until the content's exit animation finishes.
 */
export const PopoverPositioner = defineComponent({
  name: "KimakPopoverPositioner",
  inheritAttrs: false,
  props: presencePartProps,
  setup(props, { slots, attrs }) {
    const { getApi, service } = usePopoverContext();
    const presence = usePresence({
      present: () => getApi().open,
      forceMount: () => props.forceMount,
    });

    // Runs while open only, not during the exit animation.
    useTrackWhile(() => getApi().open, service, trackPopover);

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
 * The dialog panel (`role="dialog"`) that holds the popover's content.
 * Mounted while open and until its exit animation finishes.
 */
export const PopoverContent = defineComponent({
  name: "KimakPopoverContent",
  inheritAttrs: false,
  props: presencePartProps,
  setup(props, { slots, attrs }) {
    const { getApi } = usePopoverContext();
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

/** The heading that names the popover. The content is labelled by it while it is rendered. */
export const PopoverTitle = defineComponent({
  name: "KimakPopoverTitle",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    const { getApi } = usePopoverContext();
    return (): VNode =>
      h(props.as ?? "h2", mergeProps(getApi().getTitleProps(), attrs), slots.default?.());
  },
});

/** Text that describes the popover. The content is described by it while it is rendered. */
export const PopoverDescription = defineComponent({
  name: "KimakPopoverDescription",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    const { getApi } = usePopoverContext();
    return (): VNode =>
      h(props.as ?? "p", mergeProps(getApi().getDescriptionProps(), attrs), slots.default?.());
  },
});

/** A button inside the content that closes the popover and returns focus to the trigger. */
export const PopoverClose = defineComponent({
  name: "KimakPopoverClose",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    const { getApi } = usePopoverContext();
    return (): VNode =>
      h(props.as ?? "button", mergeProps(getApi().getCloseProps(), attrs), slots.default?.());
  },
});
