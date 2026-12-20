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
 * Native button attributes (`type`, `name`, `value`, `form`, `disabled`) are dropped when the
 * result is not a button, so a button part can render as a link or as a wrapper such as
 * `<span tabIndex={0} />`:
 *
 * - For an element, when its `type` is a tag name other than `"button"` and the part renders a
 *   `<button>` by default. The part's own attributes are dropped before the merge, so attributes
 *   the element sets itself stay.
 * - For a function, when the element it returns is an `<a>`. Other results are left as they are.
 * - A component type (`render={<ButtonRoot />}`, `render={<Link />}`) cannot be inspected, because
 *   what it renders is only known after React renders it. It receives the part's props as they
 *   are, so it has to handle them itself.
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

/**
 * Drops native button attributes when the element a `render` function returned is a link. The
 * function spreads the part's props itself, so they cannot be told from its own afterwards; only
 * the `<a>` case is handled, as before.
 */
export function withoutNativeButtonAttrs(element: ReactElement): ReactElement {
  if (element.type !== "a") return element;
  return createElement("a", omitNativeButtonAttrs({ ...(element.props as Dict) }));
}

/**
 * Merges a part's props into a `render` element, dropping the native button attributes first
 * when the element is not a button: its `type` is a tag name other than `"button"` and the part
 * renders a `<button>` by default, or it is an `<a>`. An element whose `type` is a component
 * cannot be inspected, so it gets the props untouched.
 */
export function mergeIntoRenderElement(
  defaultTagName: string,
  element: ReactElement<Dict>,
  props: Dict,
): Dict {
  const { type } = element;
  const notAButton = typeof type === "string" && type !== "button";
  const dropsAttrs = notAButton && (defaultTagName === "button" || type === "a");
  return mergeProps(dropsAttrs ? omitNativeButtonAttrs(props) : props, element.props);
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
    return cloneElement(render, mergeIntoRenderElement(defaultTagName, render, props));
  }

  return createElement(defaultTagName, props);
}
