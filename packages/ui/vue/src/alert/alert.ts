import { asProp, mergeProps } from "@kimak/headless-vue";
import { defineComponent, h, type PropType, type VNode } from "vue";
import {
  alertAttrs,
  alertDescriptionAttrs,
  alertIconAttrs,
  alertTitleAttrs,
  type AlertRole,
  type AlertVariant,
} from "./alert-attrs.js";

/** Props of an alert part. Host attributes pass through to the rendered element. */
export interface AlertPartProps {
  /**
   * Host tag, such as `as="h2"` on a title.
   * @default "div"
   */
  as?: string;
}

/** Props of {@link Alert}. Host attributes pass through to the rendered element. */
export interface AlertProps extends AlertPartProps {
  /**
   * The colors, written to `data-variant`. A `data-variant` attribute passed
   * by the consumer wins.
   * @default "default"
   */
  variant?: AlertVariant;
  /**
   * Makes the alert a live region that screen readers announce. Omit it for a
   * callout that is on the page from the start. Use `"status"` for a polite
   * update after a user action, and `"alert"` only for an urgent message that
   * must interrupt.
   */
  role?: AlertRole;
}

/**
 * A callout for a message that needs attention. It is static by default: pass
 * `role="status"` or `role="alert"` when it appears in response to something
 * the user did.
 *
 * @example
 * ```vue
 * <Alert variant="destructive" role="alert">
 *   <AlertTitle>Payment failed</AlertTitle>
 *   <AlertDescription>Check your card details and try again.</AlertDescription>
 * </Alert>
 * ```
 */
export const Alert = defineComponent({
  name: "KimakAlert",
  inheritAttrs: false,
  props: {
    variant: String as PropType<AlertVariant | undefined>,
    role: String as PropType<AlertRole | undefined>,
    as: asProp(),
  },
  setup(props, { slots, attrs }) {
    return (): VNode =>
      h(
        props.as ?? "div",
        mergeProps(alertAttrs({ variant: props.variant }), { role: props.role }, attrs),
        slots.default?.(),
      );
  },
});

/**
 * The icon at the start of an `Alert`. Put an SVG inside; it is sized to 1rem
 * and takes the alert's text color. Hidden from assistive technology, so the
 * title carries the meaning.
 */
export const AlertIcon = defineComponent({
  name: "KimakAlertIcon",
  inheritAttrs: false,
  props: {
    as: asProp(),
  },
  setup(props, { slots, attrs }) {
    return (): VNode =>
      h(
        props.as ?? "div",
        mergeProps(alertIconAttrs(), { "aria-hidden": "true" }, attrs),
        slots.default?.(),
      );
  },
});

/** A short summary of the `Alert` message. */
export const AlertTitle = defineComponent({
  name: "KimakAlertTitle",
  inheritAttrs: false,
  props: {
    as: asProp(),
  },
  setup(props, { slots, attrs }) {
    return (): VNode =>
      h(props.as ?? "div", mergeProps(alertTitleAttrs(), attrs), slots.default?.());
  },
});

/** The details of the `Alert` message. It can hold paragraphs and links. */
export const AlertDescription = defineComponent({
  name: "KimakAlertDescription",
  inheritAttrs: false,
  props: {
    as: asProp(),
  },
  setup(props, { slots, attrs }) {
    return (): VNode =>
      h(props.as ?? "div", mergeProps(alertDescriptionAttrs(), attrs), slots.default?.());
  },
});
