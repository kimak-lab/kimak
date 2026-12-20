import {
  connectSelect,
  getSelectValue,
  type SelectContext,
  type SelectProps as CoreSelectProps,
  type SelectService,
  type Snapshot,
} from "@kimak/core";
import { normalizeProps } from "../normalize-props.js";
import { useSelector } from "../use-selector.svelte.js";
import { useSelectContext, type SvelteSelectApi } from "./context.js";

type SelectSnapshot = Snapshot<SelectContext, CoreSelectProps>;

/**
 * What the select keeps out of the shell on top of the highlight: state that only an effect, the
 * label, or a group reads. The structural parts do not render from it, so a change of it must not
 * derive them again.
 */
const SHELL_CONTEXT_EXCLUDED = new Set([
  "highlightedValue",
  "value",
  "entry",
  "lastChange",
  "itemTexts",
  "labels",
]);

/** The props the shell leaves out: `value` becomes `placeholder`, and `items` only matters to the label. */
const SHELL_PROPS_EXCLUDED = new Set(["value", "items"]);

/**
 * Everything the structural parts (the trigger, the positioner, the content) render from. It
 * leaves out the highlight, which moves on every arrow key and pointer move and which only
 * items show; the callbacks, whose identity changes with every update of the root; the `items`
 * array, which only the label reads; and the selected value, of which the parts need one fact:
 * whether there is one (`data-placeholder`).
 */
export function selectShell(snapshot: SelectSnapshot): Record<string, unknown> {
  const { context, props } = snapshot;
  const shell: Record<string, unknown> = { placeholder: getSelectValue(context, props) === "" };
  for (const [key, value] of Object.entries(props)) {
    if (typeof value !== "function" && !SHELL_PROPS_EXCLUDED.has(key))
      shell[`props.${key}`] = value;
  }
  for (const [key, value] of Object.entries(context)) {
    if (!SHELL_CONTEXT_EXCLUDED.has(key)) shell[`context.${key}`] = value;
  }
  return shell;
}

/** What {@link useShellApi} returns. */
export interface ShellApi {
  /** The service of the closest select, as the root provided it. */
  service: SelectService;
  /**
   * Returns the api of the closest select. Reactive on everything but the highlight and the
   * value, so a part that reads it derives again when the select opens, closes, or is measured,
   * and not when the highlight moves or a value is chosen that leaves `data-placeholder` as it
   * was.
   */
  getApi: () => SvelteSelectApi;
}

/**
 * Connects the closest select for a structural part: the trigger, the positioner, or the
 * content. `connect()` gets the plain service: `getSnapshot()` of it subscribes nothing, so the
 * part follows the shell slice and nothing else.
 *
 * Call it during component initialisation.
 */
export function useShellApi(): ShellApi {
  const { service } = useSelectContext();
  const getShell = useSelector(service, selectShell);
  const api = $derived.by(() => {
    getShell();
    return connectSelect(service, normalizeProps);
  });
  return { service, getApi: () => api };
}
