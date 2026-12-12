"use client";

import { createContext, useContext, type Context } from "react";

/**
 * Creates the context that carries a component's service from its Root to its parts, and the
 * hook that reads it.
 *
 * The Root provides the service itself, never an object built during render, so the context
 * value keeps its identity and providing it re-renders nothing. The hook throws
 * `[kimak] <Component> parts must be wrapped in <Component>Root` when a part is used outside
 * its Root.
 *
 * @param component The component's PascalCase name, such as `"Popover"`.
 * @returns The context (render it as the provider) and the hook that reads the service.
 *
 * @example
 * ```tsx
 * const [PopoverServiceContext, usePopoverService] =
 *   createServiceContext<PopoverService>("Popover");
 *
 * // in PopoverRoot
 * return <PopoverServiceContext value={service}>{children}</PopoverServiceContext>;
 *
 * // in a part
 * const service = usePopoverService();
 * ```
 */
export function createServiceContext<TService>(
  component: string,
): readonly [Context<TService | null>, () => TService] {
  const ServiceContext = createContext<TService | null>(null);
  ServiceContext.displayName = `${component}ServiceContext`;

  function useService(): TService {
    const service = useContext(ServiceContext);
    if (service === null) {
      throw new Error(`[kimak] ${component} parts must be wrapped in ${component}Root`);
    }
    return service;
  }

  return [ServiceContext, useService] as const;
}
