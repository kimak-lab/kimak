import type { CollapsibleEvents, CollapsibleProps as CollapsibleSpecProps } from "@kimak/spec";
import type { CommonProps } from "../types.js";

export type { CollapsibleDataState } from "@kimak/spec";

/** The props of the collapsible machine: the spec props, `onOpenChange`, and `getRootNode`. */
export interface CollapsibleProps extends CollapsibleSpecProps, CollapsibleEvents, CommonProps {}

/** The state of the collapsible machine. */
export interface CollapsibleContext {
  /** Uncontrolled open state. Ignored while `props.open` is defined. */
  open: boolean;
  /**
   * Whether the content element is in the DOM. The trigger's `aria-controls` points at the
   * content only while this is `true`, so the reference never dangles.
   */
  contentRendered: boolean;
}

/** An event of the collapsible machine. */
export type CollapsibleEvent =
  /** The user toggled the collapsible. Ignored while disabled. */
  | { type: "TOGGLE" }
  /** A programmatic change (`api.setOpen`). Works while disabled. */
  | { type: "SET_OPEN"; open: boolean }
  /** The content element entered or left the DOM. */
  | { type: "CONTENT_RENDERED"; rendered: boolean };

/** The props `getContentProps()` takes. */
export interface CollapsibleContentProps {
  /**
   * The content is kept in the DOM while closed. It then gets the `hidden` attribute. The adapter
   * decides whether to mount the part; this only decides `hidden`.
   *
   * @default false
   */
  forceMount?: boolean;
}

/** The defaults of the collapsible props. */
export const collapsibleDefaults = {
  defaultOpen: false,
  disabled: false,
} as const;

/**
 * The CSS custom properties the content size is written to. They match the `cssVars` of the
 * content part in the spec.
 */
export const collapsibleContentVars = {
  height: "--kimak-collapsible-content-height",
  width: "--kimak-collapsible-content-width",
} as const;
