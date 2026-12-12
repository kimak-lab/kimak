import type { ComponentSpec } from "@kimak/spec";
import type { CommonProps } from "./types.js";

/** The slice of a spec that `machinePropKeys` reads. */
export type MachinePropSource = Pick<ComponentSpec, "props" | "events">;

/** The machine prop names of a spec: its props, its events, and core's `getRootNode`. */
export type MachinePropKey<TSpec extends MachinePropSource> =
  | Extract<keyof TSpec["props"] | keyof TSpec["events"], string>
  | Extract<keyof CommonProps, "getRootNode">;

/**
 * Lists the props a component's machine reads, from its spec: every key of `spec.props` and
 * `spec.events`, plus `getRootNode`. Adapters pass the result to `splitProps` to separate
 * machine props from the host element's attributes, so the list never drifts from the spec.
 *
 * Look props (`variant`, `size`) are not in `spec.props`, so they stay with the host props.
 *
 * @example
 * ```ts
 * const BUTTON_MACHINE_KEYS = machinePropKeys(buttonSpec);
 * const [machineProps, hostProps] = splitProps(props, BUTTON_MACHINE_KEYS);
 * ```
 */
export function machinePropKeys<const TSpec extends MachinePropSource>(
  spec: TSpec,
): readonly MachinePropKey<TSpec>[] {
  return [
    ...Object.keys(spec.props),
    ...Object.keys(spec.events),
    "getRootNode",
  ] as MachinePropKey<TSpec>[];
}
