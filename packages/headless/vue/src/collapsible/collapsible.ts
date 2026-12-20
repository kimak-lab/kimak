import {
  connectCollapsible,
  createCollapsibleMachine,
  machinePropKeys,
  omitNativeButtonAttrs,
  splitProps,
  trackCollapsibleContent,
  type CollapsibleApi,
  type CollapsibleProps as CoreCollapsibleProps,
  type CollapsibleService,
  type Direction,
} from "@kimak/core";
import { collapsibleSpec } from "@kimak/spec";
import { defineComponent, h, watch, type PropType, type VNode } from "vue";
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
import { tracked, useMachine } from "../use-machine.js";
import { usePresence } from "../use-presence.js";
import { useTrackWhile } from "../use-track-while.js";

/**
 * Props of {@link CollapsibleRoot}: the collapsible machine props (`open`, `defaultOpen`,
 * `onOpenChange`, `disabled`, …) and the host tag. Other attributes go to the `<div>`. Supports
 * `v-model:open`.
 */
export interface CollapsibleRootProps extends CoreCollapsibleProps, PartProps {}

/**
 * Props of {@link CollapsibleTrigger}: the host tag. Other attributes go to the `<button>`. Any
 * tag other than `button` drops the native button attributes (`type`, `disabled`).
 */
export interface CollapsibleTriggerProps extends PartProps {}

/**
 * Props of {@link CollapsibleContent}: `forceMount` and the host tag. Other attributes go to the
 * `<div>`.
 */
export interface CollapsibleContentProps extends PresencePartProps {}

interface CollapsibleContext {
  /** The tracked service: reading its snapshot in render subscribes to every change. */
  service: CollapsibleService;
  getApi: () => CollapsibleApi<VuePropTypes>;
}

const COLLAPSIBLE_MACHINE_KEYS = machinePropKeys(collapsibleSpec);

const [provideCollapsibleContext, useCollapsibleContext] =
  createPartContext<CollapsibleContext>("Collapsible");

/**
 * Reads the api of the nearest {@link CollapsibleRoot} (`open`, `disabled`, `setOpen`, `toggle`,
 * and the part prop getters). Returns a getter, so a read in a render function or `computed`
 * stays reactive and re-runs when the state changes.
 *
 * @example
 * ```ts
 * const getCollapsible = useCollapsible();
 * return () => h("span", getCollapsible().open ? "Show less" : "Show more");
 * ```
 */
export function useCollapsible(): () => CollapsibleApi<VuePropTypes> {
  return useCollapsibleContext().getApi;
}

/**
 * Renders the root `<div>`, runs the collapsible machine, and provides it to the parts. The
 * root's `id` is the component `id`, so a `<label for>` or an anchor can point at it. Supports
 * `v-model:open` next to `onOpenChange`.
 */
export const CollapsibleRoot = defineComponent({
  name: "KimakCollapsibleRoot",
  inheritAttrs: false,
  props: {
    id: String,
    ids: Object as PropType<CoreCollapsibleProps["ids"]>,
    dir: String as PropType<Direction>,
    open: optionalBoolean,
    defaultOpen: optionalBoolean,
    disabled: optionalBoolean,
    onOpenChange: Function as PropType<CoreCollapsibleProps["onOpenChange"]>,
    getRootNode: Function as PropType<CoreCollapsibleProps["getRootNode"]>,
    ...partProps,
  },
  emits: {
    "update:open": (_open: boolean) => true,
  },
  setup(props, { slots, attrs, emit }) {
    const defaultId = createKimakId();
    const dir = useDirection(() => props.dir);
    const service = useMachine(createCollapsibleMachine, () => {
      const [machineProps] = splitProps(props, COLLAPSIBLE_MACHINE_KEYS);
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

    const getApi = () => connectCollapsible(tracked(service), normalizeProps);
    provideCollapsibleContext({ service, getApi });

    return (): VNode =>
      h(props.as ?? "div", mergeProps(getApi().getRootProps(), attrs), slots.default?.());
  },
});

/**
 * Renders the `<button>` that opens and closes the content. It is natively `disabled` while the
 * collapsible is disabled, and `aria-expanded` and `aria-controls` describe the content.
 */
export const CollapsibleTrigger = defineComponent({
  name: "KimakCollapsibleTrigger",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    const { getApi } = useCollapsibleContext();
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
 * Renders the `<div>` that is shown while the collapsible is open. It is mounted only while open
 * and stays mounted until its exit animation finishes. While it is mounted it carries its natural
 * size in `--kimak-collapsible-content-height` and `--kimak-collapsible-content-width`, so CSS can
 * animate to and from it. Content that is open on the first render does not animate in.
 */
export const CollapsibleContent = defineComponent({
  name: "KimakCollapsibleContent",
  inheritAttrs: false,
  props: presencePartProps,
  setup(props, { slots, attrs }) {
    const { getApi, service } = useCollapsibleContext();
    const presence = usePresence({
      present: () => getApi().open,
      forceMount: () => props.forceMount,
    });

    // Content that is open on its first render does not play its opening animation. That ends
    // with the first change of the open state: later mounts (reopening) must animate. `sync`, so
    // the flag is set before the effect below can start for the content that this change mounts.
    const initialOpen = getApi().open;
    let changed = false;
    watch(
      () => getApi().open,
      () => {
        changed = true;
      },
      { flush: "sync" },
    );

    // Keyed off `mounted`, not `open` (unlike the other effects): the closing animation still
    // needs the variables. The effect watches `data-state` itself, so a change of the open state
    // does not restart it. `useTrackWhile` fits: `track` reads only the plain flags above, so
    // the effect restarts when the part mounts or unmounts and at no other time.
    useTrackWhile(
      () => presence.mounted.value,
      service,
      (tracked) => {
        const node = tracked.refs.content;
        if (!node) return () => {};
        return trackCollapsibleContent(node, {
          suppressInitialAnimation: initialOpen && !changed,
        });
      },
    );

    return (): VNode | null => {
      if (!presence.mounted.value) return null;
      return h(
        props.as ?? "div",
        mergeProps(
          getApi().getContentProps({ forceMount: props.forceMount }),
          { ref: presence.ref },
          attrs,
        ),
        slots.default?.(),
      );
    };
  },
});
