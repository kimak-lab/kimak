import type {
  ButtonHTMLAttributes,
  HTMLAttributes,
  InputHTMLAttributes,
  LabelHTMLAttributes,
} from "react";
import { createNormalizer } from "@kimak/core";

/**
 * The React prop bag for each tag `connect()` can emit. Pass it as the type argument of a
 * core `*Api` (`PopoverApi<ReactPropTypes>`) so part getters return React props.
 */
export interface ReactPropTypes {
  /** Props of a generic element part (`div`, `span`, `h2`, …). */
  element: HTMLAttributes<HTMLElement>;
  /** Props of a native `<button>` part. */
  button: ButtonHTMLAttributes<HTMLButtonElement>;
  /** Props of a native `<label>` part. */
  label: LabelHTMLAttributes<HTMLLabelElement>;
  /** Props of a native `<input>` part. */
  input: InputHTMLAttributes<HTMLInputElement>;
}

/**
 * The normalizer every React part passes to `connect()`. It is the identity: `connect()` already
 * emits the React DOM dialect (`onClick`, `htmlFor`, object `style`, callback `ref`).
 *
 * @example
 * ```ts
 * const api = connectPopover(service, normalizeProps);
 * ```
 */
export const normalizeProps = createNormalizer<ReactPropTypes>();
