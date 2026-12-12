"use client";

import type { ComponentProps, JSX, ReactElement } from "react";
import { useRender, type RenderProp } from "./use-render.js";

/** Any intrinsic element name React knows, such as `"div"`, `"button"`, or `"svg"`. */
export type PrimitiveTag = keyof JSX.IntrinsicElements;

/** Props of `Primitive.<tag>`: the element's own props plus `render`. */
export type PrimitiveProps<TTag extends PrimitiveTag> = ComponentProps<TTag> & {
  /** Replaces the rendered element. See {@link RenderProp}. */
  render?: RenderProp;
};

/** The component behind `Primitive.<tag>`. */
export type PrimitiveComponent<TTag extends PrimitiveTag> = (
  props: PrimitiveProps<TTag>,
) => ReactElement;

type AnyPrimitive = (props: { render?: RenderProp; [prop: string]: unknown }) => ReactElement;

const components = new Map<string, AnyPrimitive>();

function createPrimitive(tag: string): AnyPrimitive {
  function Primitive({ render, ...props }: { render?: RenderProp; [prop: string]: unknown }) {
    return useRender({ defaultTagName: tag, render, props });
  }
  Primitive.displayName = `Primitive.${tag}`;
  return Primitive;
}

/**
 * Renders any intrinsic element with support for the `render` prop: `Primitive.div`,
 * `Primitive.button`, `Primitive.section`, …
 *
 * Each member is a component created on first access and reused afterwards, so its identity is
 * stable. Being a component (unlike `useRender`), it can be rendered conditionally after a part
 * has returned early.
 *
 * @example
 * ```tsx
 * if (!presence.mounted) return null;
 * return <Primitive.div render={render} {...contentProps} />;
 * ```
 */
export const Primitive = new Proxy(
  {} as { readonly [TTag in PrimitiveTag]: PrimitiveComponent<TTag> },
  {
    get(target, key) {
      // Symbols and `then` are never tags; answering them would make the object look like a
      // promise or an iterator to code that probes it.
      if (typeof key !== "string" || key === "then") return Reflect.get(target, key);
      let component = components.get(key);
      if (!component) {
        component = createPrimitive(key);
        components.set(key, component);
      }
      return component;
    },
  },
);
