import type { AccordionItemProps as CoreAccordionItemProps, AccordionProps } from "@kimak/core";
import type { HTMLAttributes } from "svelte/elements";
import type { ButtonPartProps, PartProps, PresencePartProps } from "../types.js";

/**
 * Props of `AccordionRoot`: the accordion machine props (`value`, `defaultValue`,
 * `onValueChange`, `multiple`, `disabled`, `orientation`, `loop`, …), the `<div>` attributes, `as`,
 * and `ref`. Supports `bind:value` next to `onValueChange`. The bound array reaches the machine
 * only as a new array: mutating it in place changes nothing.
 */
export interface AccordionRootProps
  extends
    AccordionProps,
    Omit<HTMLAttributes<HTMLDivElement>, keyof AccordionProps>,
    Pick<PartProps<HTMLDivElement>, "as" | "ref"> {}

/** Props of `AccordionItem`: `value`, `disabled`, the `<div>` attributes, `as`, and `ref`. */
export interface AccordionItemProps
  extends
    CoreAccordionItemProps,
    Omit<HTMLAttributes<HTMLDivElement>, keyof CoreAccordionItemProps>,
    Pick<PartProps<HTMLDivElement>, "as" | "ref"> {}

/**
 * Props of `AccordionHeader`: the `<h3>` attributes, `as`, and `ref`. Name another heading
 * element with `as` to change the level.
 */
export type AccordionHeaderProps = PartProps<HTMLHeadingElement>;

/** Props of `AccordionTrigger`: the `<button>` attributes, the link attributes for `as="a"`, `as`, and `ref`. */
export type AccordionTriggerProps = ButtonPartProps;

/** Props of `AccordionContent`: `forceMount`, the `<div>` attributes, `as`, and `ref`. */
export type AccordionContentProps = PresencePartProps<HTMLDivElement>;

/** Props of `AccordionBody`: the `<div>` attributes, `as`, and `ref`. */
export type AccordionBodyProps = PartProps<HTMLDivElement>;
