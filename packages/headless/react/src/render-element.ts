import { cloneElement, createElement, isValidElement, type ReactElement } from "react";
import { mergeProps, omitNativeButtonAttrs, type Dict } from "@kimak/core";

/**
 * Replaces the element a part renders.
 *
 * - An element (`render={<a href="/docs" />}`) is cloned with the part's props merged in; its
 *   own props win, handlers from both run, and refs are composed.
 * - A function (`render={(props, state) => <a {...props} />}`) receives the part's props and
 *   state and owns the returned element.
 *
 * When the result is an `<a>`, native button attributes (`type`, `name`, `value`, `form`,
 * `disabled`) are dropped, so a button part can render as a link.
 */
export type RenderProp<TState = Record<string, unknown>> =
  ReactElement | ((props: Record<string, unknown>, state: TState) => ReactElement);

/** Adds the optional {@link RenderProp} `render` to a part's props. */
export type WithRender<T = object, TState = Record<string, unknown>> = T & {
  /** Replaces the rendered element. See {@link RenderProp}. */
  render?: RenderProp<TState>;
};

/** Options of {@link renderElement} and `useRender`. */
export interface RenderElementOptions<TState = Record<string, unknown>> {
  /** The intrinsic element rendered when `render` is not set, such as `"button"`. */
  defaultTagName: string;
  /** The consumer's `render` prop. */
  render?: RenderProp<TState> | undefined;
  /** The part's merged props, including `children` and `ref`. */
  props: Record<string, unknown>;
  /** State passed to a `render` function as its second argument. */
  state?: TState;
}

/** Drops native button attributes when the rendered element is a link. */
export function withoutNativeButtonAttrs(element: ReactElement): ReactElement {
  if (element.type !== "a") return element;
  return createElement("a", omitNativeButtonAttrs({ ...(element.props as Dict) }));
}

/**
 * Renders the `defaultTagName` element with `props`, or the consumer's `render` element or
 * function with `props` merged in.
 *
 * It uses no hooks and this module has no `"use client"` directive, so look-only components
 * built with it (Badge, Card, Separator) render as React Server Components and ship no
 * JavaScript. Parts of machine components use `Primitive.<tag>` or `useRender` instead, which
 * also keep a composed `ref` stable across renders.
 *
 * @example
 * ```tsx
 * export function Badge({ render, variant, ...props }: BadgeProps) {
 *   return renderElement({
 *     defaultTagName: "span",
 *     render,
 *     props: mergeProps(badgeAttrs({ variant }), props),
 *   });
 * }
 * ```
 */
export function renderElement<TState = Record<string, unknown>>({
  defaultTagName,
  render,
  props,
  state,
}: RenderElementOptions<TState>): ReactElement {
  if (typeof render === "function") {
    return withoutNativeButtonAttrs(render(props, (state ?? {}) as TState));
  }

  if (render != null) {
    if (!isValidElement<Dict>(render)) {
      throw new Error("[kimak] `render` expects a React element or a function");
    }
    return withoutNativeButtonAttrs(cloneElement(render, mergeProps(props, render.props)));
  }

  return createElement(defaultTagName, props);
}
