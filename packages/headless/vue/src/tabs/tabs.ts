import {
  connectTabs,
  createTabsMachine,
  machinePropKeys,
  omitNativeButtonAttrs,
  selectTabsContentState,
  selectTabsTriggerState,
  splitProps,
  type Direction,
  type TabsApi,
  type TabsContentProps as CoreTabsContentProps,
  type TabsProps as CoreTabsProps,
  type TabsService,
  type TabsTriggerProps as CoreTabsTriggerProps,
} from "@kimak/core";
import { tabsSpec, type Orientation, type TabsActivationMode } from "@kimak/spec";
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
import { SlotBoundary } from "../slot-boundary.js";
import { tracked, useMachine } from "../use-machine.js";
import { usePresence } from "../use-presence.js";
import { useSelector } from "../use-selector.js";

/**
 * Props of {@link TabsRoot}: the tabs machine props (`value`, `defaultValue`, `onValueChange`,
 * `orientation`, `loop`, `activationMode`, …) and the host tag. Other attributes go to the
 * `<div>`. Supports `v-model:value`.
 */
export interface TabsRootProps extends CoreTabsProps, PartProps {}

/** Props of {@link TabsList}: the host tag. Other attributes go to the `<div>`. */
export interface TabsListProps extends PartProps {}

/**
 * Props of {@link TabsTrigger}: `value`, `disabled`, and the host tag. Other attributes go to the
 * `<button>`.
 */
export interface TabsTriggerProps extends CoreTabsTriggerProps {
  /**
   * Host tag. Adapter-local composition, not a portable contract. Any tag other than `button`
   * drops the native button attributes (`type`, `disabled`, …); it then has to provide keyboard
   * activation itself.
   *
   * @default "button"
   */
  as?: string;
}

/**
 * Props of {@link TabsContent}: `value`, `forceMount`, and the host tag. Other attributes go to
 * the `<div>`.
 */
export interface TabsContentProps extends CoreTabsContentProps, PresencePartProps {}

interface TabsContext {
  /** The tracked service: reading its snapshot in render subscribes to every change. */
  service: TabsService;
  getApi: () => TabsApi<VuePropTypes>;
}

const TABS_MACHINE_KEYS = machinePropKeys(tabsSpec);

const [provideTabsContext, useTabsContext] = createPartContext<TabsContext>("Tabs");

/**
 * Reads the api of the nearest {@link TabsRoot} (`value`, `orientation`, `setValue`, and the part
 * prop getters). Returns a getter, so a read in a render function or `computed` stays reactive;
 * it re-runs on every change, focus moves included. Triggers and panels do not use it: they
 * subscribe to their own slice.
 *
 * @example
 * ```ts
 * const getTabs = useTabs();
 * return () => h("output", getTabs().value ?? "No tab selected");
 * ```
 */
export function useTabs(): () => TabsApi<VuePropTypes> {
  return useTabsContext().getApi;
}

/**
 * Renders the root `<div>` and runs the tabs machine. Give it a `defaultValue` (or a `value`):
 * without one no tab is selected and no panel shows. Supports `v-model:value` next to
 * `onValueChange`.
 *
 * It does not subscribe to the machine state: its props depend only on the props it is given,
 * so selecting a tab or moving focus does not re-render it.
 */
export const TabsRoot = defineComponent({
  name: "KimakTabsRoot",
  inheritAttrs: false,
  props: {
    id: String,
    ids: Object as PropType<CoreTabsProps["ids"]>,
    dir: String as PropType<Direction>,
    value: String,
    defaultValue: String,
    orientation: String as PropType<Orientation>,
    loop: optionalBoolean,
    activationMode: String as PropType<TabsActivationMode>,
    onValueChange: Function as PropType<CoreTabsProps["onValueChange"]>,
    getRootNode: Function as PropType<CoreTabsProps["getRootNode"]>,
    ...partProps,
  },
  emits: {
    "update:value": (_value: string) => true,
  },
  setup(props, { slots, attrs, emit }) {
    const defaultId = createKimakId();
    const dir = useDirection(() => props.dir);
    const service = useMachine(createTabsMachine, () => {
      const [machineProps] = splitProps(props, TABS_MACHINE_KEYS);
      return {
        ...machineProps,
        id: props.id ?? defaultId,
        dir: dir(),
        onValueChange: (value: string) => {
          emit("update:value", value);
          props.onValueChange?.(value);
        },
      };
    });

    const getApi = () => connectTabs(tracked(service), normalizeProps);
    provideTabsContext({ service, getApi });

    return (): VNode => {
      // Untracked: the root props are id, dir, and orientation, which reach the machine from
      // this component's own props before it renders. Reading the tracked snapshot would
      // re-render the root, and with it the slot, on every selection and focus move.
      const api = connectTabs(service, normalizeProps);
      return h(props.as ?? "div", mergeProps(api.getRootProps(), attrs), slots.default?.());
    };
  },
});

/**
 * Renders the `role="tablist"` `<div>` that holds the triggers. While focus is outside it, it is
 * the list's only tab stop and forwards focus to the active tab, or to the first enabled tab.
 * Name it with `aria-label` or `aria-labelledby`.
 */
export const TabsList = defineComponent({
  name: "KimakTabsList",
  inheritAttrs: false,
  props: partProps,
  setup(props, { slots, attrs }) {
    const { getApi } = useTabsContext();
    return (): VNode => {
      const content = slots.default;
      return h(
        props.as ?? "div",
        mergeProps(getApi().getListProps(), attrs),
        // The list re-renders on every focus move (its tab stop follows focus). The boundary
        // keeps that from recreating the triggers, so each one re-renders from its own slice
        // only.
        content ? h(SlotBoundary, { content }) : undefined,
      );
    };
  },
});

/**
 * Renders one `<button role="tab">`. Click, Space, and Enter select its tab, and so does focus
 * while `activationMode` is `automatic`; the arrow keys, Home, and End move focus to the other
 * enabled triggers.
 *
 * It re-renders only when its own slice of the tabs changes (selected, focused, whether its panel
 * is rendered, and the orientation) or its own props change, so selecting a tab does not
 * re-render the other triggers.
 */
export const TabsTrigger = defineComponent({
  name: "KimakTabsTrigger",
  inheritAttrs: false,
  props: {
    value: { type: String, required: true },
    disabled: optionalBoolean,
    ...partProps,
  },
  setup(props, { slots, attrs }) {
    const { service } = useTabsContext();
    const state = useSelector(service, (snapshot) => selectTabsTriggerState(snapshot, props.value));

    return (): VNode => {
      // The slice is the trigger's only reactive read of the machine. `connect()` runs on the
      // plain service (not `tracked`), so a change outside the slice does not re-render this trigger; the
      // trigger props depend on the slice alone.
      void state.value;
      const api = connectTabs(service, normalizeProps);
      const tag = props.as ?? "button";
      const triggerProps = mergeProps(
        api.getTriggerProps({ value: props.value, disabled: props.disabled }),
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
 * Renders the `role="tabpanel"` `<div>` of one tab. It is rendered only while its tab is
 * selected, and it stays mounted for its exit animation (`data-state="inactive"`). With
 * `forceMount` it stays in the DOM, `hidden`, while the tab is not selected.
 *
 * It re-renders only when its own slice of the tabs changes (selected, whether its trigger is
 * rendered, and the orientation) or its own props change.
 */
export const TabsContent = defineComponent({
  name: "KimakTabsContent",
  inheritAttrs: false,
  props: {
    value: { type: String, required: true },
    ...presencePartProps,
  },
  setup(props, { slots, attrs }) {
    const { service } = useTabsContext();
    const state = useSelector(service, (snapshot) => selectTabsContentState(snapshot, props.value));
    const presence = usePresence({
      present: () => state.value.active,
      forceMount: () => props.forceMount,
    });

    return (): VNode | null => {
      // The slice is the panel's only reactive read of the machine; see `TabsTrigger`.
      void state.value;
      if (!presence.mounted.value) return null;
      const api = connectTabs(service, normalizeProps);
      return h(
        props.as ?? "div",
        mergeProps(
          api.getContentProps({ value: props.value, forceMount: props.forceMount }),
          { ref: presence.ref },
          attrs,
        ),
        slots.default?.(),
      );
    };
  },
});
