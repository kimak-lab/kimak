import type {
  TabsContentProps as CoreTabsContentProps,
  TabsProps,
  TabsTriggerProps as CoreTabsTriggerProps,
} from "@kimak/core";
import type { HTMLAttributes } from "svelte/elements";
import type { ButtonPartProps, PartProps } from "../types.js";

/**
 * Props of `TabsRoot`: the tabs machine props (`value`, `defaultValue`, `onValueChange`,
 * `orientation`, `loop`, `activationMode`, …), the `<div>` attributes, `as`, and `ref`. Supports
 * `bind:value` next to `onValueChange`.
 */
export interface TabsRootProps
  extends
    TabsProps,
    Omit<HTMLAttributes<HTMLDivElement>, keyof TabsProps>,
    Pick<PartProps<HTMLDivElement>, "as" | "ref"> {}

/** Props of `TabsList`: the `<div>` attributes, `as`, and `ref`. */
export type TabsListProps = PartProps<HTMLDivElement>;

/**
 * Props of `TabsTrigger`: `value`, `disabled`, the `<button>` attributes, the link attributes for
 * `as="a"`, `as`, and `ref`.
 */
export interface TabsTriggerProps
  extends CoreTabsTriggerProps, Omit<ButtonPartProps, keyof CoreTabsTriggerProps> {}

/** Props of `TabsContent`: `value`, `forceMount`, the `<div>` attributes, `as`, and `ref`. */
export interface TabsContentProps
  extends
    CoreTabsContentProps,
    Omit<HTMLAttributes<HTMLDivElement>, keyof CoreTabsContentProps>,
    Pick<PartProps<HTMLDivElement>, "as" | "ref"> {}
