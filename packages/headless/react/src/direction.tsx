"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Direction } from "@kimak/core";

const DirectionContext = createContext<Direction>("ltr");
DirectionContext.displayName = "DirectionContext";

/** Props of {@link DirectionProvider}. */
export interface DirectionProviderProps {
  /** The text direction of everything inside. */
  dir: Direction;
  /** The subtree that inherits the direction. */
  children?: ReactNode;
}

/**
 * Sets the text direction for every Kimak component inside it that has no `dir` prop of its
 * own. Renders no DOM; set `dir` on your own element as well so the browser lays out text.
 */
export function DirectionProvider({ dir, children }: DirectionProviderProps) {
  return <DirectionContext value={dir}>{children}</DirectionContext>;
}

/**
 * Returns `dir` when it is set, otherwise the direction from the nearest
 * {@link DirectionProvider} (`"ltr"` without one).
 *
 * @example
 * ```ts
 * const resolvedDir = useDirection(props.dir);
 * ```
 */
export function useDirection(dir?: Direction): Direction {
  const context = useContext(DirectionContext);
  return dir ?? context;
}
