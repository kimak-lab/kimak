import {
  createDropdownMenuMachine,
  getDropdownMenuIds,
  getDropdownMenuParent,
  splitProps,
  type DropdownMenuContext as DropdownMenuMachineContext,
  type DropdownMenuProps as CoreDropdownMenuProps,
  type Snapshot,
} from "@kimak/core";
import {
  dropdownMenuSpec,
  type DropdownMenuSubEvents,
  type DropdownMenuSubProps as SpecSubProps,
  type DropdownMenuSubTriggerProps as SpecSubTriggerProps,
} from "@kimak/spec";
import { defineComponent, h, type PropType, type VNode } from "vue";
import { createKimakId } from "../create-id.js";
import { mergeProps } from "../merge-props.js";
import {
  optionalBoolean,
  partProps,
  presencePartProps,
  type PartProps,
  type PresencePartProps,
} from "../part.js";
import { SlotBoundary } from "../slot-boundary.js";
import { useMachine } from "../use-machine.js";
import { usePresence } from "../use-presence.js";
import { useSelector } from "../use-selector.js";
import { provideDropdownMenuContext, useDropdownMenuContext } from "./context.js";
import {
  useItemState,
  useShellApi,
  useTrackDropdownMenu,
  withoutClickWhileDisabled,
} from "./use-dropdown-menu-api.js";

/**
 * Props of {@link DropdownMenuSub}: the machine props of a submenu (`open`, `defaultOpen`,
 * `onOpenChange`, `sideOffset`, `alignOffset`, `collisionPadding`, `loopFocus`). Supports
 * `v-model:open`.
 */
export interface DropdownMenuSubProps extends SpecSubProps, DropdownMenuSubEvents {}

/**
 * Props of {@link DropdownMenuSubTrigger}: `disabled`, `textValue`, and the host tag. Its default
 * tag is `div`.
 */
export interface DropdownMenuSubTriggerProps extends PartProps, SpecSubTriggerProps {}

/** Props of {@link DropdownMenuSubPositioner}. Its default tag is `div`. */
export interface DropdownMenuSubPositionerProps extends PresencePartProps {}

/** Props of {@link DropdownMenuSubContent}. Its default tag is `div`. */
export interface DropdownMenuSubContentProps extends PresencePartProps {}

const SUB_MACHINE_KEYS = Object.keys(dropdownMenuSpec.parts.sub.props) as (keyof (SpecSubProps &
  DropdownMenuSubEvents))[];

type MenuSnapshot = Snapshot<DropdownMenuMachineContext, CoreDropdownMenuProps>;

/** The direction of the menu around a submenu, which the submenu shares. */
const selectDir = (snapshot: MenuSnapshot) => snapshot.props.dir ?? "ltr";

/**
 * Runs the machine of a submenu and provides it to the parts inside as their menu, linked to the
 * menu around it. Renders no element. Put a `DropdownMenuSubTrigger` and a
 * `DropdownMenuSubContent` inside, in a menu content or in another submenu's content. The
 * submenu takes the `dir` and the variant of the menu around it; its `modal`, `closeOnEscape`,
 * and `closeOnInteractOutside` are the root's. Supports `v-model:open` next to `onOpenChange`.
 */
export const DropdownMenuSub = defineComponent({
  name: "KimakDropdownMenuSub",
  inheritAttrs: false,
  props: {
    open: optionalBoolean,
    defaultOpen: optionalBoolean,
    onOpenChange: Function as PropType<DropdownMenuSubEvents["onOpenChange"]>,
    sideOffset: Number,
    alignOffset: Number,
    collisionPadding: Number,
    loopFocus: optionalBoolean,
  },
  emits: {
    "update:open": (_open: boolean) => true,
  },
  setup(props, { slots, emit }) {
    const { service: parent, getVariant } = useDropdownMenuContext();
    const defaultId = createKimakId();
    // Followed reactively: the parent's `dir` can change after the submenu was created.
    const dir = useSelector(parent, selectDir);
    const service = useMachine(createDropdownMenuMachine, () => {
      const [machineProps] = splitProps(props, SUB_MACHINE_KEYS);
      return {
        ...machineProps,
        id: defaultId,
        dir: dir.value,
        parent,
        onOpenChange: (open: boolean) => {
          emit("update:open", open);
          props.onOpenChange?.(open);
        },
      };
    });

    // The submenu is the nearest menu of everything inside it.
    provideDropdownMenuContext({ service, getVariant });

    return (): VNode[] | undefined => slots.default?.();
  },
});

/**
 * The `role="menuitem"` that opens a submenu. It is an item of the menu around the submenu and
 * the trigger of the submenu: the arrow key that points toward it, Enter, and Space open it, the
 * pointer opens it after a short rest, and a click opens it at once. While it is disabled it does
 * not run an `onClick` listener you passed.
 *
 * It follows two subscriptions: the highlight of the menu around it, for its own id, and the
 * open state of its submenu. Moving the highlight between the other items does not re-render it.
 */
export const DropdownMenuSubTrigger = defineComponent({
  name: "KimakDropdownMenuSubTrigger",
  inheritAttrs: false,
  props: {
    ...partProps,
    disabled: optionalBoolean,
    textValue: String,
  },
  setup(props, { slots, attrs }) {
    const context = useDropdownMenuContext();
    const { service, getVariant } = context;
    const parent = getDropdownMenuParent(service);
    if (!parent) {
      throw new Error("[kimak] DropdownMenuSubTrigger must be wrapped in DropdownMenuSub");
    }
    const getTriggerId = () =>
      getDropdownMenuIds(service.getSnapshot().props, getVariant())["sub-trigger"];

    // Two subscriptions: the highlight lives in the menu around the submenu, and the open state
    // in the submenu itself.
    const highlight = useItemState(parent, getTriggerId);
    const getApi = useShellApi(context);
    return (): VNode => {
      void highlight.value;
      const triggerProps = mergeProps(
        getApi().getSubTriggerProps({ disabled: props.disabled, textValue: props.textValue }),
        withoutClickWhileDisabled(attrs, props.disabled),
      );
      return h(props.as ?? "div", triggerProps, slots.default?.());
    };
  },
});

/**
 * The fixed-position wrapper that places the submenu on the inline-end side of its sub trigger.
 * While the submenu is open it runs the dropdown menu effects for it (positioning, dismissal,
 * focus); it stays mounted while closing until the exit animations of its subtree finish.
 */
export const DropdownMenuSubPositioner = defineComponent({
  name: "KimakDropdownMenuSubPositioner",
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
        mergeProps(getApi().getSubPositionerProps(), { ref: presence.ref }, attrs),
        content ? h(SlotBoundary, { content }) : undefined,
      );
    };
  },
});

/**
 * The `role="menu"` panel of a submenu, labelled by its sub trigger. Focus moves into it when it
 * is opened with the keyboard. It stays mounted while closing until its exit animation finishes.
 */
export const DropdownMenuSubContent = defineComponent({
  name: "KimakDropdownMenuSubContent",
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
        mergeProps(getApi().getSubContentProps(), { ref: presence.ref }, attrs),
        content ? h(SlotBoundary, { content }) : undefined,
      );
    };
  },
});
