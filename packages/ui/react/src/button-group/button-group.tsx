import { mergeProps, renderElement, type RenderProp } from "@kimak/headless-react";
import type { ComponentProps } from "react";
import {
  buttonGroupAttrs,
  buttonGroupSeparatorAttrs,
  buttonGroupTextAttrs,
  type ButtonGroupOrientation,
} from "./button-group-attrs.js";

/** Props of {@link ButtonGroup}: the native `<div>` attributes and `orientation`. */
export interface ButtonGroupProps extends ComponentProps<"div"> {
  /**
   * The direction the buttons are laid out in, written as `data-orientation`.
   *
   * @default "horizontal"
   */
  orientation?: ButtonGroupOrientation;
}

/**
 * A `role="group"` `<div>` that joins related buttons visually. Label it with `aria-label` or
 * `aria-labelledby`; pass `role="toolbar"` when it is a toolbar.
 */
export function ButtonGroup({ orientation, ...props }: ButtonGroupProps) {
  return <div {...mergeProps(buttonGroupAttrs({ orientation }), { role: "group" }, props)} />;
}

/** Props of {@link ButtonGroupSeparator}: the native `<div>` attributes and `orientation`. */
export interface ButtonGroupSeparatorProps extends ComponentProps<"div"> {
  /**
   * The direction of the divider line. `vertical` divides a horizontal group.
   *
   * @default "vertical"
   */
  orientation?: ButtonGroupOrientation;
}

/** A `role="separator"` `<div>` that divides buttons inside a {@link ButtonGroup}. */
export function ButtonGroupSeparator({
  orientation = "vertical",
  ...props
}: ButtonGroupSeparatorProps) {
  return (
    <div
      {...mergeProps(
        buttonGroupSeparatorAttrs({ orientation }),
        { role: "separator", "aria-orientation": orientation },
        props,
      )}
    />
  );
}

/** Props of {@link ButtonGroupText}: the native `<div>` attributes and `render`. */
export interface ButtonGroupTextProps extends ComponentProps<"div"> {
  /** Replaces the default `<div>`, for example `render={<label htmlFor="url" />}`. */
  render?: RenderProp;
}

/**
 * A text segment inside a {@link ButtonGroup}, such as a unit or a URL prefix. Renders a
 * `<div>`; use `render` to make it a `<label>` for an adjacent input.
 */
export function ButtonGroupText({ render, ...props }: ButtonGroupTextProps) {
  return renderElement({
    defaultTagName: "div",
    render,
    props: mergeProps(buttonGroupTextAttrs(), props),
  });
}
