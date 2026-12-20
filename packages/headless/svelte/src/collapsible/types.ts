import type { CollapsibleProps } from "@kimak/core";
import type { HTMLAttributes } from "svelte/elements";
import type { ButtonPartProps, PartProps, PresencePartProps } from "../types.js";

/**
 * Props of `CollapsibleRoot`: the collapsible machine props (`open`, `defaultOpen`,
 * `onOpenChange`, `disabled`, …), the `<div>` attributes, `as`, and `ref`. Supports `bind:open`
 * next to `onOpenChange`.
 */
export interface CollapsibleRootProps
  extends
    CollapsibleProps,
    Omit<HTMLAttributes<HTMLDivElement>, keyof CollapsibleProps>,
    Pick<PartProps<HTMLDivElement>, "as" | "ref"> {}

/** Props of `CollapsibleTrigger`: the `<button>` attributes, the link attributes for `as="a"`, `as`, and `ref`. */
export type CollapsibleTriggerProps = ButtonPartProps;

/** Props of `CollapsibleContent`: `forceMount`, the `<div>` attributes, `as`, and `ref`. */
export type CollapsibleContentProps = PresencePartProps<HTMLDivElement>;
