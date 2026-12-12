import { mergeProps } from "@kimak/headless-vue";
import {
  ToggleGroupItem as ToggleGroupItemPart,
  ToggleGroupRoot,
  type ToggleGroupItemProps as ToggleGroupItemPartProps,
  type ToggleGroupRootProps,
} from "@kimak/headless-vue/toggle-group";
import type { ToggleSize, ToggleVariant } from "@kimak/spec";
import {
  defineComponent,
  h,
  inject,
  provide,
  type InjectionKey,
  type PropType,
  type VNode,
} from "vue";
import { toggleGroupAttrs, toggleGroupItemAttrs } from "./toggle-group-attrs.js";

/** The look a group passes down to its items. */
interface ToggleGroupLook {
  variant?: ToggleVariant | undefined;
  size?: ToggleSize | undefined;
}

// A getter, not a value: an item reads the group's look props in its render, so it re-renders
// when they change and only then.
const ToggleGroupLookKey: InjectionKey<() => ToggleGroupLook> = Symbol("kimak-toggle-group-look");

const readNoLook = (): ToggleGroupLook => ({});

/** Props of {@link ToggleGroupItem}: the headless item props plus the look props. */
export interface ToggleGroupItemProps extends ToggleGroupItemPartProps {
  /**
   * The look, written as `data-variant`.
   *
   * @default the group's variant
   */
  variant?: ToggleVariant;
  /**
   * The size, written as `data-size`.
   *
   * @default the group's size
   */
  size?: ToggleSize;
}

/**
 * One toggle button of a {@link ToggleGroup}, in the group's `variant` and `size` unless it sets
 * its own. Its slot content is the accessible name; give an icon-only item an `aria-label`.
 */
export const ToggleGroupItem = defineComponent({
  name: "KimakToggleGroupItemSugar",
  inheritAttrs: false,
  props: {
    /** The value the item adds to the group's value while it is on. */
    value: { type: String, required: true },
    variant: String as PropType<ToggleVariant | undefined>,
    size: String as PropType<ToggleSize | undefined>,
  },
  setup(props, { slots, attrs }) {
    const getGroupLook = inject(ToggleGroupLookKey, readNoLook);
    // `disabled` and `as` travel in `attrs` and are declared by the headless item.
    return (): VNode => {
      const group = getGroupLook();
      return h(
        ToggleGroupItemPart,
        {
          ...mergeProps(
            toggleGroupItemAttrs({
              variant: props.variant ?? group.variant,
              size: props.size ?? group.size,
            }),
            attrs,
          ),
          value: props.value,
        },
        slots,
      );
    };
  },
});

/**
 * Props of {@link ToggleGroup}: the headless root props plus the look props of every item.
 * Supports `v-model:value`.
 */
export interface ToggleGroupProps extends ToggleGroupRootProps {
  /**
   * The look of every item, written as `data-variant` on the group and on the items. An item's
   * own `variant` wins.
   *
   * @default "default"
   */
  variant?: ToggleVariant;
  /**
   * The size of every item, written as `data-size` on the group and on the items. An item's own
   * `size` wins.
   *
   * @default "md"
   */
  size?: ToggleSize;
}

/**
 * A set of toggle buttons that holds on/off state, joined into one control: the headless root
 * with `variant` and `size` written as data attributes and passed down to every
 * {@link ToggleGroupItem}. Name it with `aria-label`. Supports `v-model:value`. For a row of
 * action buttons, use a `ButtonGroup`.
 *
 * `ToggleGroup.Root` is the headless root, without the look; `ToggleGroup.Item` is
 * {@link ToggleGroupItem}.
 *
 * @example
 * ```vue
 * <ToggleGroup v-model:value="align" aria-label="Text alignment" variant="outline">
 *   <ToggleGroupItem value="left" aria-label="Align left"><AlignLeftIcon /></ToggleGroupItem>
 *   <ToggleGroupItem value="center" aria-label="Align center"><AlignCenterIcon /></ToggleGroupItem>
 * </ToggleGroup>
 * ```
 */
export const ToggleGroup = Object.assign(
  defineComponent({
    name: "KimakToggleGroup",
    inheritAttrs: false,
    props: {
      variant: String as PropType<ToggleVariant | undefined>,
      size: String as PropType<ToggleSize | undefined>,
    },
    setup(props, { slots, attrs }) {
      provide(ToggleGroupLookKey, () => ({ variant: props.variant, size: props.size }));
      // The root props (`value`, `multiple`, …) and the `v-model:value` listener travel in
      // `attrs` and are declared by `ToggleGroupRoot`, which casts them.
      return (): VNode =>
        h(
          ToggleGroupRoot,
          mergeProps(toggleGroupAttrs({ variant: props.variant, size: props.size }), attrs),
          slots,
        );
    },
  }),
  {
    /** The headless root, without the look props. Same as `ToggleGroupRoot`. */
    Root: ToggleGroupRoot,
    /** An item in the group's look. Same as `ToggleGroupItem`. */
    Item: ToggleGroupItem,
  },
);
