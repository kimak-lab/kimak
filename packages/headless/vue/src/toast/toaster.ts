import {
  connectToaster,
  selectToast,
  selectToastIds,
  trackToaster,
  type Toaster as ToasterStore,
  type ToastData,
} from "@kimak/core";
import {
  defineComponent,
  h,
  type PropType,
  type SlotsType,
  type VNode,
  type VNodeChild,
} from "vue";
import { mergeProps } from "../merge-props.js";
import { normalizeProps } from "../normalize-props.js";
import { asProp, partProps, type PartProps } from "../part.js";
import { Portal } from "../portal.js";
import { useTrackWhile } from "../use-track-while.js";
import { provideToastId, provideToastRegion, useToastRegion } from "./context.js";
import { ToastAction, ToastClose, ToastDescription, ToastRoot, ToastTitle } from "./toast.js";
import { useToasterSelector } from "./use-toaster-snapshot.js";

/**
 * The scoped slot of a {@link Toaster}: it receives one toast and returns its content, which must
 * contain exactly one {@link ToastRoot}. It runs again when that toast changes, and only then.
 */
export type ToastRenderer = (props: { toast: ToastData }) => VNodeChild;

/** Props of {@link Toaster}: the toaster, where to render, and the host tag of the viewport. */
export interface ToasterProps extends PartProps {
  /** The toaster whose toasts this region shows. Create it once, outside any component. */
  toaster: ToasterStore;
  /**
   * The element the region is rendered into.
   * @default document.body
   */
  container?: HTMLElement | null;
}

/**
 * The structure of a toast that has no scoped slot: the title, the description, the action, and
 * the close button, each only when the toast has it.
 */
function renderDefaultToast(toast: ToastData): VNode {
  return h(ToastRoot, null, () => [
    toast.title ? h(ToastTitle) : null,
    toast.description ? h(ToastDescription) : null,
    h(ToastAction),
    h(ToastClose),
  ]);
}

/**
 * One toast of the region. It follows its own toast only, and it is the boundary the scoped slot
 * runs behind: the slot runs in this component's render, so a change to this toast re-runs it
 * here and nowhere else, and a toast that arrives or leaves does not touch the items that stay.
 * A slot called from the list would recreate the content of every item with the list, and Vue
 * force-updates a component that receives slot content.
 */
const ToastItem = defineComponent({
  name: "KimakToastItem",
  props: {
    /** The id of the toast. The list keys the item by it, so it never changes. */
    id: { type: String, required: true },
    /** The scoped slot of the region, such as its `slots.default`. */
    content: Function as PropType<ToastRenderer | undefined>,
  },
  setup(props) {
    const { snapshot } = useToastRegion();
    const id = props.id;
    provideToastId(id);
    const toast = useToasterSelector(snapshot, (value) => selectToast(value, id), Object.is);
    return (): VNodeChild => {
      const current = toast.value;
      if (!current) return null;
      return props.content ? props.content({ toast: current }) : renderDefaultToast(current);
    };
  },
});

/**
 * The region of one toaster: the viewport, with one item per toast. `Toaster` keys it by the
 * toaster, so another toaster starts a new region and stops the old one.
 */
const ToasterRegion = defineComponent({
  name: "KimakToasterRegion",
  inheritAttrs: false,
  props: {
    ...partProps,
    toaster: { type: Object as PropType<ToasterStore>, required: true },
    content: Function as PropType<ToastRenderer | undefined>,
  },
  setup(props, { attrs }) {
    const toaster = props.toaster;
    const { snapshot } = provideToastRegion(toaster);
    // The list follows the ids only: it does not render again when a toast changes.
    const ids = useToasterSelector(snapshot, selectToastIds);

    // Timers and listeners belong to the mounted region. The portal renders one render later, so
    // the effect looks the elements up when an event arrives, not when it starts.
    useTrackWhile(() => true, toaster, trackToaster);

    return (): VNode =>
      h(
        props.as ?? "div",
        mergeProps(connectToaster(toaster, normalizeProps).getViewportProps(), attrs),
        ids.value.map((id) => h(ToastItem, { key: id, id, content: props.content })),
      );
  },
});

/** One key per toaster, so a `Toaster` given another toaster starts a new region. */
const regionKeys = new WeakMap<ToasterStore, symbol>();

function getRegionKey(toaster: ToasterStore): symbol {
  let key = regionKeys.get(toaster);
  if (!key) {
    key = Symbol("kimak-toast-region");
    regionKeys.set(toaster, key);
  }
  return key;
}

/**
 * Renders the region that shows the toasts of a toaster: a labelled `<div role="region">` in a
 * portal (a direct child of `body` by default), with one toast per toast the toaster shows.
 * Other attributes go to the viewport.
 *
 * While it is mounted it runs the toaster's effects: the lifetimes, pausing, the shortcut,
 * Escape, and focus hand-off. Render it once per toaster, anywhere in the tree. Toasts created
 * before it mounted appear when it does. It renders nothing on the server.
 *
 * The default slot is scoped (`#default="{ toast }"`) and renders the content of one toast. It
 * returns exactly one `ToastRoot` with the parts inside. Without it each toast renders its title,
 * description, action, and close button, as it has them. The slot runs behind a boundary per
 * toast, so it runs again for the toast that changed and for no other.
 *
 * It re-renders when a toast arrives or leaves, not when a toast changes. Passing another
 * `toaster` replaces the region: the old toaster stops being tracked and the new one starts.
 *
 * @example
 * ```ts
 * h(Toaster, { toaster }, {
 *   default: ({ toast }) =>
 *     h(ToastRoot, null, () => [h(ToastTitle, null, () => `${toast.meta?.emoji} ${toast.title}`), h(ToastClose)]),
 * });
 * ```
 */
export const Toaster = defineComponent({
  name: "KimakToaster",
  inheritAttrs: false,
  props: {
    toaster: { type: Object as PropType<ToasterStore>, required: true },
    container: {
      type: Object as PropType<HTMLElement | null>,
      default: null,
    },
    as: asProp(),
  },
  slots: Object as SlotsType<{ default: { toast: ToastData } }>,
  setup(props, { slots, attrs }) {
    return (): VNode =>
      h(Portal, { container: props.container }, () =>
        h(ToasterRegion, {
          ...attrs,
          key: getRegionKey(props.toaster),
          toaster: props.toaster,
          as: props.as,
          content: slots.default,
        }),
      );
  },
});
