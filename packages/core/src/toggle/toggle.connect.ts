import { toggleAnatomy, type TogglePart } from "@kimak/spec";
import type { DictPropTypes, NormalizeProps, PropTypes } from "../normalize.js";
import { createIds } from "../platform/ids.js";
import { dataIf } from "../types.js";
import { getToggleDataState, getTogglePressed, type ToggleService } from "./toggle.machine.js";

/** The api of a toggle: its state, the setters, and the props of the root. */
export interface ToggleApi<T extends PropTypes = DictPropTypes> {
  /** The toggle is on. */
  pressed: boolean;
  /** The toggle is disabled. */
  disabled: boolean;
  /** Requests a pressed state, as a controlled parent would. Works while disabled. */
  setPressed: (pressed: boolean) => void;
  /** Toggles as a user press would. Ignored while disabled. */
  toggle: () => void;
  /** Props of the root `<button>`. */
  getRootProps: () => T["button"];
}

/** The id of every toggle part, generated from `props.id` and merged with `props.ids`. */
export function getToggleIds(props: {
  id?: string;
  ids?: Partial<Record<TogglePart, string>>;
}): Record<TogglePart, string> {
  return { ...createIds(props.id ?? "toggle", toggleAnatomy.parts), ...props.ids };
}

/**
 * Connects a toggle service to framework props. The root is a native `<button>` with
 * `aria-pressed`; its native activation (click, Space, Enter) toggles it.
 *
 * @example
 * ```ts
 * const api = connectToggle(service, normalizeProps);
 * api.getRootProps(); // { type: "button", "aria-pressed": false, "data-state": "off", onClick, … }
 * ```
 */
export function connectToggle<T extends PropTypes>(
  service: ToggleService,
  normalize: NormalizeProps<T>,
): ToggleApi<T> {
  const { context, props } = service.getSnapshot();
  const pressed = getTogglePressed(context, props);
  const disabled = Boolean(props.disabled);
  const ids = getToggleIds(props);

  return {
    pressed,
    disabled,
    setPressed: (next) => {
      service.send({ type: "SET_PRESSED", pressed: next });
    },
    toggle: () => {
      service.send({ type: "TOGGLE" });
    },
    getRootProps: () =>
      normalize.button({
        ...toggleAnatomy.root.attrs(),
        id: ids.root,
        dir: props.dir ?? "ltr",
        type: "button",
        disabled: disabled || undefined,
        "aria-pressed": pressed,
        "data-state": getToggleDataState(pressed),
        "data-disabled": dataIf(disabled),
        ref: service.ref("root"),
        onClick: () => {
          service.send({ type: "TOGGLE" });
        },
      }),
  };
}
