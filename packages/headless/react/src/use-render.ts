"use client";

import { cloneElement, createElement, isValidElement, type ReactElement } from "react";
import type { Dict, PossibleRef } from "@kimak/core";
import {
  mergeIntoRenderElement,
  withoutNativeButtonAttrs,
  type RenderElementOptions,
} from "./render-element.js";
import { useComposedRefs } from "./use-merged-props.js";

export type { RenderProp, WithRender } from "./render-element.js";

/** Options of {@link useRender}. */
export type UseRenderOptions<TState = Record<string, unknown>> = RenderElementOptions<TState>;

/**
 * Renders a part: the `defaultTagName` element with `props`, or the consumer's `render`
 * element or function with `props` merged in. Unlike `renderElement`, it keeps the composed
 * `ref` stable across renders, so React does not detach and re-attach it every time.
 *
 * It is a hook, so a part that may render nothing renders `Primitive.<tag>` instead, which is
 * a component and can come after an early `return null`. Look-only components that should stay
 * Server Components use `renderElement`.
 *
 * @example
 * ```tsx
 * function Toolbar({ render, ...props }: WithRender<ComponentProps<"div">>) {
 *   return useRender({ defaultTagName: "div", render, props: { role: "toolbar", ...props } });
 * }
 * ```
 */
export function useRender<TState = Record<string, unknown>>({
  defaultTagName,
  render,
  props,
  state,
}: UseRenderOptions<TState>): ReactElement {
  const element = isValidElement<Dict>(render) ? render : null;
  // Composed here rather than in `mergeProps`, so the merged ref keeps its identity across
  // renders and React does not re-attach it every time.
  const ref = useComposedRefs(
    props.ref as PossibleRef<unknown>,
    element?.props.ref as PossibleRef<unknown>,
  );

  if (typeof render === "function") {
    return withoutNativeButtonAttrs(render(props, (state ?? {}) as TState));
  }

  if (render != null) {
    if (!element) {
      throw new Error("[kimak] `render` expects a React element or a function");
    }
    const merged = mergeIntoRenderElement(defaultTagName, element, props);
    merged.ref = ref;
    return cloneElement(element, merged);
  }

  return createElement(defaultTagName, props);
}
