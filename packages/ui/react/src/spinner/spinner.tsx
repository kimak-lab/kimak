import { mergeProps } from "@kimak/headless-react";
import type { ComponentProps } from "react";
import { spinnerAttrs } from "./spinner-attrs.js";

/** Props of {@link Spinner}: the native `<span>` attributes. */
export type SpinnerProps = ComponentProps<"span">;

/**
 * A decorative loading spinner: a `<span>` with the spinner anatomy, hidden from assistive
 * technology. Announce the busy state on the control it belongs to (`aria-busy`) instead.
 */
export function Spinner(props: SpinnerProps) {
  return <span {...mergeProps(spinnerAttrs(), { "aria-hidden": true }, props)} />;
}
