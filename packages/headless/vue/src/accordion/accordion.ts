import {
  accordionContentVars,
  connectAccordion,
  createAccordionMachine,
  machinePropKeys,
  omitNativeButtonAttrs,
  selectAccordionItemState,
  splitProps,
  trackCollapsibleContent,
  type AccordionApi,
  type AccordionItemProps as CoreAccordionItemProps,
  type AccordionItemState,
  type AccordionProps as CoreAccordionProps,
  type AccordionService,
  type Direction,
} from "@kimak/core";
import { accordionSpec, type Orientation } from "@kimak/spec";
import {
  defineComponent,
  h,
  inject,
  provide,
  watch,
  type ComputedRef,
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
import { tracked, useMachine } from "../use-machine.js";
import { usePresence } from "../use-presence.js";
import { useSelector } from "../use-selector.js";
import { useTrackWhile } from "../use-track-while.js";

/**
 * Props of {@link AccordionRoot}: the accordion machine props (`value`, `defaultValue`,
 * `onValueChange`, `multiple`, `disabled`, `orientation`, `loop`, …) and the host tag. Other
 * attributes go to the `<div>`. Supports `v-model:value`.
 */
export interface AccordionRootProps extends CoreAccordionProps, PartProps {}

/**
 * Props of {@link AccordionItem}: `value`, `disabled`, and the host tag. Other attributes go to
 * the `<div>`.
 */
export interface AccordionItemProps extends CoreAccordionItemProps, PartProps {}

/** Props of {@link AccordionHeader}: the host tag. Other attributes go to the `<h3>`. */
export interface AccordionHeaderProps extends PartProps {}

/**
 * Props of {@link AccordionTrigger}: the host tag. Other attributes go to the `<button>`. Any tag
 * other than `button` drops the native button attributes (`type`, `disabled`).
 */
export interface AccordionTriggerProps extends PartProps {}

/**
 * Props of {@link AccordionContent}: `forceMount` and the host tag. Other attributes go to the
 * `<div>`.
 */
export interface AccordionContentProps extends PresencePartProps {}

/** Props of {@link AccordionBody}: the host tag. Other attributes go to the `<div>`. */
export interface AccordionBodyProps extends PartProps {}

interface AccordionContext {
  /** The tracked service: reading its snapshot in render subscribes to every change. */
  service: AccordionService;
  getApi: () => AccordionApi<VuePropTypes>;
}

const ACCORDION_MACHINE_KEYS = machinePropKeys(accordionSpec);

const [provideAccordionContext, useAccordionContext] =
  createPartContext<AccordionContext>("Accordion");

// A getter, not a value: the parts of an item read the item's props in their render, so they
// re-render when `value` or `disabled` change and only then.
const AccordionItemKey: InjectionKey<() => CoreAccordionItemProps> = Symbol("kimak-accordion-item");

function useAccordionItem(): () => CoreAccordionItemProps {
  const getItem = inject(AccordionItemKey, null);
  if (getItem === null) {
    throw new Error("[kimak] Accordion item parts must be wrapped in AccordionItem");
  }
  return getItem;
}

/**
 * What every part inside an item needs: the service, the item's props, and the slice of the
 * accordion the item renders from. The root error comes first, so a part outside the accordion
 * reports the missing root and not the missing item.
 */
function useAccordionItemPart(): {
  service: AccordionService;
  getItem: () => CoreAccordionItemProps;
  state: ComputedRef<AccordionItemState>;
} {
  const { service } = useAccordionContext();
  const getItem = useAccordionItem();
  const state = useSelector(service, (snapshot) =>
    selectAccordionItemState(snapshot, getItem().value),
  );
  return { service, getItem, state };
}

/**
 * Reads the api of the nearest {@link AccordionRoot} (`value`, `multiple`, `disabled`,
 * `orientation`, `setValue`, `toggle`, and the part prop getters). Returns a getter, so a read in
 * a render function or `computed` stays reactive and re-runs on every change. Item parts do not
 * use it: they subscribe to their own item's slice.
 *
 * @example
 * ```ts
 * const getAccordion = useAccordion();
 * return () => h("output", `${getAccordion().value.length} open`);
 * ```
 */
export function useAccordion(): () => AccordionApi<VuePropTypes> {
  return useAccordionContext().getApi;
}

/**
 * Renders the root `<div>` and runs the accordion machine. The root's `id` is the component
 * `id`, so a `<label for>` or an anchor can point at it. Supports `v-model:value` next to
 * `onValueChange`.
 *
 * It does not subscribe to the machine state: its props depend only on the props it is given, so
 * toggling an item does not re-render it, and it needs no `SlotBoundary`.
 */
export const AccordionRoot = defineComponent({
  name: "KimakAccordionRoot",
  inheritAttrs: false,
  props: {
    id: String,
    ids: Object as PropType<CoreAccordionProps["ids"]>,
    dir: String as PropType<Direction>,
    multiple: optionalBoolean,
    value: Array as PropType<string[]>,
    defaultValue: Array as PropType<string[]>,
    disabled: optionalBoolean,
    orientation: String as PropType<Orientation>,
    loop: optionalBoolean,
    onValueChange: Function as PropType<CoreAccordionProps["onValueChange"]>,
    getRootNode: Function as PropType<CoreAccordionProps["getRootNode"]>,
    ...partProps,
  },
  emits: {
    "update:value": (_value: string[]) => true,
  },
  setup(props, { slots, attrs, emit }) {
    const defaultId = createKimakId();
    const dir = useDirection(() => props.dir);
    const service = useMachine(createAccordionMachine, () => {
      const [machineProps] = splitProps(props, ACCORDION_MACHINE_KEYS);
      return {
        ...machineProps,
        id: props.id ?? defaultId,
        dir: dir(),
        onValueChange: (value: string[]) => {
          emit("update:value", value);
          props.onValueChange?.(value);
        },
      };
    });

    const getApi = () => connectAccordion(tracked(service), normalizeProps);
    provideAccordionContext({ service, getApi });

    return (): VNode => {
      // Untracked: the root props are id, dir, and orientation, which reach the machine from
      // this component's own props before it renders. Reading the tracked snapshot would
      // re-render the root, and with it the slot, on every toggle.
      const api = connectAccordion(service, normalizeProps);
      return h(props.as ?? "div", mergeProps(api.getRootProps(), attrs), slots.default?.());
    };
  },
});

/**
 * Renders one section of the accordion and shares its `value` and `disabled` with the header,
 * trigger, content, and body inside it. Those parts throw outside an item.
 *
 * It re-renders only when its own slice of the accordion changes (open, the accordion's
 * `disabled` and `orientation`, and whether its trigger and content are rendered) or its own
 * props change, so toggling another item does not re-render it.
 */
export const AccordionItem = defineComponent({
  name: "KimakAccordionItem",
  inheritAttrs: false,
  props: {
    value: { type: String, required: true },
    disabled: optionalBoolean,
    ...partProps,
  },
  setup(props, { slots, attrs }) {
    const { service } = useAccordionContext();
    const state = useSelector(service, (snapshot) =>
      selectAccordionItemState(snapshot, props.value),
    );
    provide(AccordionItemKey, () => ({ value: props.value, disabled: props.disabled }));

    return (): VNode => {
      // The slice is the item's only reactive read of the machine. `connect()` runs on the
      // plain service (not `tracked`), so a change outside the slice does not re-render this item; the item
      // props depend on the slice alone.
      void state.value;
      const api = connectAccordion(service, normalizeProps);
      return h(
        props.as ?? "div",
        mergeProps(api.getItemProps({ value: props.value, disabled: props.disabled }), attrs),
        slots.default?.(),
      );
    };
  },
});

/**
 * Renders the heading that wraps a trigger, an `<h3>` by default. Its level is yours to choose:
 * `as="h2"` fits the heading into the page outline.
 */
export const AccordionHeader = defineComponent({
  name: "KimakAccordionHeader",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    const { service, getItem, state } = useAccordionItemPart();
    return (): VNode => {
      void state.value;
      const api = connectAccordion(service, normalizeProps);
      return h(
        props.as ?? "h3",
        mergeProps(api.getHeaderProps(getItem()), attrs),
        slots.default?.(),
      );
    };
  },
});

/**
 * Renders the `<button>` that opens and closes the content of its item. Put it inside an
 * {@link AccordionHeader}. It is natively `disabled` while its item or the accordion is disabled,
 * and `aria-expanded` and `aria-controls` describe the content. The arrow keys, Home, and End
 * move focus to the other enabled triggers.
 */
export const AccordionTrigger = defineComponent({
  name: "KimakAccordionTrigger",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    const { service, getItem, state } = useAccordionItemPart();
    return (): VNode => {
      void state.value;
      const api = connectAccordion(service, normalizeProps);
      const tag = props.as ?? "button";
      const triggerProps = mergeProps(api.getTriggerProps(getItem()), attrs);
      return h(
        tag,
        tag === "button" ? triggerProps : omitNativeButtonAttrs(triggerProps),
        slots.default?.(),
      );
    };
  },
});

/**
 * Renders the `role="region"` `<div>` that is shown while its item is open. It is mounted only
 * while open and stays mounted until its exit animation finishes. While it is mounted it carries
 * its natural size in `--kimak-accordion-content-height` and `--kimak-accordion-content-width`,
 * so CSS can animate to and from it. Content that is open on the first render does not animate
 * in. Put the padding in an {@link AccordionBody}: the content animates its height to zero.
 */
export const AccordionContent = defineComponent({
  name: "KimakAccordionContent",
  inheritAttrs: false,
  props: presencePartProps,
  setup(props, { slots, attrs }) {
    const { service, getItem, state } = useAccordionItemPart();
    const presence = usePresence({
      present: () => state.value.open,
      forceMount: () => props.forceMount,
    });

    // Content that is open on its first render does not play its opening animation. That ends
    // with the first change of the open state: later mounts (reopening) must animate. `sync`, so
    // the flag is set before the effect below can start for the content that this change mounts.
    const initialOpen = state.value.open;
    let changed = false;
    watch(
      () => state.value.open,
      () => {
        changed = true;
      },
      { flush: "sync" },
    );

    // Keyed off `mounted`, not `open` (unlike the other effects): the closing animation still
    // needs the variables. The effect watches `data-state` itself, so a change of the open state
    // does not restart it. `useTrackWhile` fits: `track` reads only the plain flags above, so
    // the effect restarts when the part mounts or unmounts, or when the item's value changes (the
    // ref it looks up is named after it), and at no other time.
    useTrackWhile(
      () => presence.mounted.value,
      service,
      (tracked) => {
        const node = tracked.refs[`content:${getItem().value}`];
        if (!node) return () => {};
        return trackCollapsibleContent(node, {
          heightVar: accordionContentVars.height,
          widthVar: accordionContentVars.width,
          suppressInitialAnimation: initialOpen && !changed,
        });
      },
      () => getItem().value,
    );

    return (): VNode | null => {
      void state.value;
      if (!presence.mounted.value) return null;
      const api = connectAccordion(service, normalizeProps);
      return h(
        props.as ?? "div",
        mergeProps(
          api.getContentProps({ ...getItem(), forceMount: props.forceMount }),
          { ref: presence.ref },
          attrs,
        ),
        slots.default?.(),
      );
    };
  },
});

/**
 * Renders the layout wrapper inside an {@link AccordionContent}. It carries the padding and the
 * text size, because the content itself animates its height down to zero and cannot hold
 * padding. It has no state of its own, so it does not subscribe to the accordion: it reads the
 * item only to make sure it sits inside one.
 */
export const AccordionBody = defineComponent({
  name: "KimakAccordionBody",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    const { service } = useAccordionContext();
    const getItem = useAccordionItem();
    return (): VNode => {
      const api = connectAccordion(service, normalizeProps);
      return h(
        props.as ?? "div",
        mergeProps(api.getBodyProps(getItem()), attrs),
        slots.default?.(),
      );
    };
  },
});
