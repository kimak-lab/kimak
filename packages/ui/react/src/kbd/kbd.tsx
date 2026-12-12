import { mergeProps, renderElement, type RenderProp } from "@kimak/headless-react";
import type { ComponentProps } from "react";
import { kbdAttrs, kbdGroupAttrs } from "./kbd-attrs.js";

/** Props of {@link Kbd}: the native `<kbd>` attributes and `render`. */
export interface KbdProps extends ComponentProps<"kbd"> {
  /** Replaces the default `<kbd>`, for example `render={<abbr title="Command" />}`. */
  render?: RenderProp;
}

/**
 * A keyboard key, shown as a keycap. Renders the native `<kbd>`.
 *
 * @example
 * ```tsx
 * Press <Kbd>Esc</Kbd> to close.
 * ```
 */
export function Kbd({ render, ...props }: KbdProps) {
  return renderElement({
    defaultTagName: "kbd",
    render,
    props: mergeProps(kbdAttrs(), props),
  });
}

/** Props of {@link KbdGroup}: the native `<kbd>` attributes and `render`. */
export interface KbdGroupProps extends ComponentProps<"kbd"> {
  /** Replaces the default `<kbd>`, for example `render={<span />}`. */
  render?: RenderProp;
}

/**
 * The keys of one shortcut. Renders a `<kbd>` around the {@link Kbd} keys, which is how HTML
 * marks up a key combination.
 *
 * @example
 * ```tsx
 * <KbdGroup>
 *   <Kbd>Ctrl</Kbd>+<Kbd>K</Kbd>
 * </KbdGroup>
 * ```
 */
export function KbdGroup({ render, ...props }: KbdGroupProps) {
  return renderElement({
    defaultTagName: "kbd",
    render,
    props: mergeProps(kbdGroupAttrs(), props),
  });
}
