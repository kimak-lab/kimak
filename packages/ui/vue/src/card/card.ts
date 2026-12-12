import { asProp, mergeProps } from "@kimak/headless-vue";
import { defineComponent, h, type PropType, type VNode } from "vue";
import {
  cardActionAttrs,
  cardAttrs,
  cardContentAttrs,
  cardDescriptionAttrs,
  cardFooterAttrs,
  cardHeaderAttrs,
  cardTitleAttrs,
  type CardSize,
} from "./card-attrs.js";

/** Props of a card part. Host attributes pass through to the rendered element. */
export interface CardPartProps {
  /**
   * Host tag, such as `as="h2"` on a title or `as="section"` on the root.
   * @default "div"
   */
  as?: string;
}

/** Props of {@link Card}. Host attributes pass through to the rendered element. */
export interface CardProps extends CardPartProps {
  /**
   * The inner spacing, written to `data-size`. A `data-size` attribute passed
   * by the consumer wins.
   * @default "md"
   */
  size?: CardSize;
}

/**
 * Builds a card part that renders `as` (a `<div>` by default) with the part's anatomy attrs.
 * Every part but the root has no props of its own, so they share this shape.
 */
function defineCardPart(name: string, partAttrs: () => Record<string, string>) {
  return defineComponent({
    name,
    inheritAttrs: false,
    props: {
      as: asProp(),
    },
    setup(props, { slots, attrs }) {
      return (): VNode => h(props.as ?? "div", mergeProps(partAttrs(), attrs), slots.default?.());
    },
  });
}

/**
 * A surface that groups related content and actions. Renders a `<div>`; use
 * `as="article"` or `as="section"` for a self-contained item or a region.
 *
 * @example
 * ```vue
 * <Card>
 *   <CardHeader>
 *     <CardTitle as="h2">Team</CardTitle>
 *     <CardDescription>Invite people to work with you.</CardDescription>
 *   </CardHeader>
 *   <CardContent>…</CardContent>
 * </Card>
 * ```
 */
export const Card = defineComponent({
  name: "KimakCard",
  inheritAttrs: false,
  props: {
    size: String as PropType<CardSize | undefined>,
    as: asProp(),
  },
  setup(props, { slots, attrs }) {
    return (): VNode =>
      h(props.as ?? "div", mergeProps(cardAttrs({ size: props.size }), attrs), slots.default?.());
  },
});

/** The top row of a `Card`: the title and the description, and an action at the end. */
export const CardHeader = defineCardPart("KimakCardHeader", cardHeaderAttrs);

/**
 * The name of a `Card`. Renders a `<div>`, so it adds no heading by default;
 * pick the level that fits the page outline with `as`, for example `as="h2"`.
 */
export const CardTitle = defineCardPart("KimakCardTitle", cardTitleAttrs);

/** Supporting text under the `CardTitle`, in the muted color. */
export const CardDescription = defineCardPart("KimakCardDescription", cardDescriptionAttrs);

/** A control in the top end corner of a `CardHeader`, such as a button or a link. */
export const CardAction = defineCardPart("KimakCardAction", cardActionAttrs);

/** The main body of a `Card`. */
export const CardContent = defineCardPart("KimakCardContent", cardContentAttrs);

/** The bottom row of a `Card`, laid out as a flex row, usually for actions. */
export const CardFooter = defineCardPart("KimakCardFooter", cardFooterAttrs);
