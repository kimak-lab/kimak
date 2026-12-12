import type { ButtonApi } from "@kimak/core";
import { createContext } from "../context.js";
import type { SveltePropTypes } from "../normalize-props.js";

/** What `ButtonRoot` provides to its parts. */
export interface ButtonContextValue {
  /** Returns the current button api. Reactive: read it inside `$derived` or markup. */
  getApi: () => ButtonApi<SveltePropTypes>;
}

/** Reads and provides the context of the closest `ButtonRoot`. */
export const [useButtonContext, provideButtonContext] = createContext<ButtonContextValue>("Button");
