import { mergeProps, renderElement, type RenderProp } from "@kimak/headless-react";
import type { ComponentProps } from "react";
import {
  alertAttrs,
  alertDescriptionAttrs,
  alertIconAttrs,
  alertTitleAttrs,
  type AlertRole,
  type AlertVariant,
} from "./alert-attrs.js";

/**
 * Props of {@link Alert}: the native `<div>` attributes, `variant`, a `role` limited to the two
 * live-region roles, and `render`.
 */
export interface AlertProps extends Omit<ComponentProps<"div">, "role"> {
  /**
   * The colors, written as `data-variant`. A `data-variant` attribute passed directly wins.
   *
   * @default "default"
   */
  variant?: AlertVariant;
  /**
   * Makes the alert a live region that screen readers announce. Omit it for a callout that is on
   * the page from the start. Use `"status"` for a polite update after a user action, and
   * `"alert"` only for an urgent message that must interrupt.
   */
  role?: AlertRole;
  /** Replaces the default `<div>`, for example `render={<section />}`. */
  render?: RenderProp;
}

/**
 * A callout for a message that needs attention. It is static by default: pass `role="status"`
 * or `role="alert"` when it appears in response to something the user did.
 *
 * @example
 * ```tsx
 * <Alert variant="destructive" role="alert">
 *   <AlertTitle>Payment failed</AlertTitle>
 *   <AlertDescription>Check your card details and try again.</AlertDescription>
 * </Alert>
 * ```
 */
export function Alert({ variant, render, ...props }: AlertProps) {
  return renderElement({
    defaultTagName: "div",
    render,
    props: mergeProps(alertAttrs({ variant }), props),
  });
}

/** Props of {@link AlertIcon}: the native `<div>` attributes and `render`. */
export interface AlertIconProps extends ComponentProps<"div"> {
  /** Replaces the default `<div>`, for example `render={<span />}`. */
  render?: RenderProp;
}

/**
 * The icon at the start of an {@link Alert}. Put an SVG inside; it is sized to 1rem and takes
 * the alert's text color. Hidden from assistive technology, so the title carries the meaning.
 */
export function AlertIcon({ render, ...props }: AlertIconProps) {
  return renderElement({
    defaultTagName: "div",
    render,
    props: mergeProps(alertIconAttrs(), { "aria-hidden": true }, props),
  });
}

/** Props of {@link AlertTitle}: the native `<div>` attributes and `render`. */
export interface AlertTitleProps extends ComponentProps<"div"> {
  /** Replaces the default `<div>`, for example `render={<h2 />}`. */
  render?: RenderProp;
}

/** A short summary of the {@link Alert} message. */
export function AlertTitle({ render, ...props }: AlertTitleProps) {
  return renderElement({
    defaultTagName: "div",
    render,
    props: mergeProps(alertTitleAttrs(), props),
  });
}

/** Props of {@link AlertDescription}: the native `<div>` attributes and `render`. */
export interface AlertDescriptionProps extends ComponentProps<"div"> {
  /** Replaces the default `<div>`, for example `render={<p />}`. */
  render?: RenderProp;
}

/** The details of the {@link Alert} message. It can hold paragraphs and links. */
export function AlertDescription({ render, ...props }: AlertDescriptionProps) {
  return renderElement({
    defaultTagName: "div",
    render,
    props: mergeProps(alertDescriptionAttrs(), props),
  });
}
