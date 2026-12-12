"use client";

import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

/** Props of {@link Portal}. */
export interface PortalProps {
  /** What to render in the portal. */
  children?: ReactNode;
  /**
   * The element to render into.
   *
   * @default document.body
   */
  container?: HTMLElement | null;
}

/**
 * Renders its children into `container` (`document.body` by default), outside the parent's
 * DOM, so overlays escape clipping and stacking ancestors. Renders nothing on the server and
 * in the first client render, so hydration matches.
 */
export function Portal({ children, container }: PortalProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);
  if (!mounted) return null;
  return createPortal(children, container ?? document.body);
}
