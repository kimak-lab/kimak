import type {
  DropdownMenuApi,
  DropdownMenuCheckedState,
  DropdownMenuService,
  DropdownMenuVariant,
} from "@kimak/core";
import { createContext } from "../context.js";
import type { SveltePropTypes } from "../normalize-props.js";

/** The dropdown menu api with Svelte prop bags. */
export type SvelteDropdownMenuApi = DropdownMenuApi<SveltePropTypes>;

/** What `DropdownMenuRoot` and `DropdownMenuSub` provide to the parts below them. */
export interface DropdownMenuContextValue {
  /**
   * Returns the api of the nearest menu or submenu. Reactive on every change of that menu, the
   * highlight included: parts do not read it, they subscribe to what they render, and only
   * `useDropdownMenu` consumers pay for it.
   */
  getApi: () => SvelteDropdownMenuApi;
  /**
   * Returns the variant the root was given. Next to the service, not inside it: the variant is a
   * prop of the root, not machine state. Submenus share the variant of the root above them.
   */
  getVariant: () => DropdownMenuVariant;
  /**
   * The service of the nearest menu or submenu, a plain object with a non-reactive
   * `getSnapshot()`; `service.refs` holds the mounted part nodes. Core keeps the controller
   * (handlers, registered items) per service object, so `connect()` and `trackDropdownMenu`
   * must receive this one.
   */
  service: DropdownMenuService;
}

/** Reads and provides the context of the nearest `DropdownMenuRoot` or `DropdownMenuSub`. */
export const [useDropdownMenuContext, provideDropdownMenuContext] =
  createContext<DropdownMenuContextValue>("DropdownMenu");

/**
 * Returns the service of the nearest menu: the root's, or the submenu's inside a
 * `DropdownMenuSub`. For a component built on the dropdown menu parts (Context Menu) that
 * connects the machine under its own variant. Throws outside a root. Most code wants
 * {@link useDropdownMenu}.
 *
 * @example
 * ```ts
 * const service = useDropdownMenuService();
 * const getVariant = useDropdownMenuVariant();
 * const api = $derived.by(() =>
 *   connectDropdownMenu(tracked(service), normalizeProps, getVariant()),
 * );
 * ```
 */
export function useDropdownMenuService(): DropdownMenuService {
  return useDropdownMenuContext().service;
}

/**
 * Returns a getter for the {@link DropdownMenuVariant} of the nearest `DropdownMenuRoot`: the
 * plain dropdown menu unless the root was given a `variant`. A component built on the dropdown
 * menu parts (Context Menu) reads it to connect the machine under its own anatomy. Like
 * {@link useDropdownMenu} it returns a getter, so reads stay reactive.
 *
 * @example
 * ```ts
 * const getVariant = useDropdownMenuVariant();
 * const scope = $derived(getVariant().anatomy.content.attrs()["data-scope"]);
 * ```
 */
export function useDropdownMenuVariant(): () => DropdownMenuVariant {
  return useDropdownMenuContext().getVariant;
}

/**
 * Reads the api of the nearest menu from inside `DropdownMenuRoot` (`open`, `highlightedId`,
 * `setOpen`, `side`, `align`, and the part prop getters). Inside a `DropdownMenuSub` it is the
 * api of the submenu. Returns a getter, so reads stay reactive inside `$derived` and markup;
 * they re-run on every change, highlight moves included. Parts do not use it: they subscribe to
 * what they render.
 *
 * Call it during component initialisation.
 *
 * @example
 * ```svelte
 * <script lang="ts">
 *   const getDropdownMenu = useDropdownMenu();
 * </script>
 *
 * <output>{getDropdownMenu().open ? "Open" : "Closed"}</output>
 * ```
 */
export function useDropdownMenu(): () => SvelteDropdownMenuApi {
  return useDropdownMenuContext().getApi;
}

/** What a radio group shares with its radio items. Getters, so a change reaches the items. */
export interface DropdownMenuRadioGroupContextValue {
  /** Returns the value of the checked radio item. */
  getValue: () => string | undefined;
  /** Reports the value of the radio item the user activated. Its identity never changes. */
  onValueChange: (value: string) => void;
}

// The keys are private to this file, and a part outside the part it needs has its own message,
// so each context reads `null` there and its `use` function throws.
const [readRadioGroup, provideDropdownMenuRadioGroupContext] =
  createContext<DropdownMenuRadioGroupContextValue | null>("DropdownMenuRadioGroup", {
    fallback: null,
  });

export { provideDropdownMenuRadioGroupContext };

/**
 * Reads the context of the nearest `DropdownMenuRadioGroup`. Throws
 * `[kimak] DropdownMenuRadioItem must be wrapped in DropdownMenuRadioGroup` outside one.
 */
export function useDropdownMenuRadioGroupContext(): DropdownMenuRadioGroupContextValue {
  const group = readRadioGroup();
  if (group === null) {
    throw new Error("[kimak] DropdownMenuRadioItem must be wrapped in DropdownMenuRadioGroup");
  }
  return group;
}

const [readGroupLabelId, provideDropdownMenuGroupContext] = createContext<string | null>(
  "DropdownMenuGroup",
  { fallback: null },
);

export { provideDropdownMenuGroupContext };

/**
 * Reads the element id of the label of the nearest `DropdownMenuGroup`: the id its label takes
 * and the group references. `null` outside a group.
 */
export function useDropdownMenuGroupLabelId(): string | null {
  return readGroupLabelId();
}

/** What a checkbox item or a radio item shares with its indicator. */
export interface DropdownMenuItemContextValue {
  /** Returns the checked state of the item. */
  getChecked: () => DropdownMenuCheckedState;
}

const [readItem, provideDropdownMenuItemContext] =
  createContext<DropdownMenuItemContextValue | null>("DropdownMenuItem", { fallback: null });

export { provideDropdownMenuItemContext };

/**
 * Reads the context of the nearest checkbox item or radio item. Throws
 * `[kimak] DropdownMenuItemIndicator must be wrapped in DropdownMenuCheckboxItem or DropdownMenuRadioItem`
 * outside one.
 */
export function useDropdownMenuItemContext(): DropdownMenuItemContextValue {
  const item = readItem();
  if (item === null) {
    throw new Error(
      "[kimak] DropdownMenuItemIndicator must be wrapped in DropdownMenuCheckboxItem or DropdownMenuRadioItem",
    );
  }
  return item;
}

// Whether the positioner of the menu around is running the menu behavior. A submenu that is open
// from its first render waits for it: the modal root marks everything outside its content inert
// when it starts, and a submenu portalled to the body before that would be marked too.
const [readTracking, provideDropdownMenuTrackingContext] = createContext<() => boolean>(
  "DropdownMenuTracking",
  { fallback: () => true },
);

export { provideDropdownMenuTrackingContext };

/**
 * Reads whether the positioner above is running the menu behavior (`true` when there is none).
 * Call it before providing a context of your own.
 */
export function useDropdownMenuTracking(): () => boolean {
  return readTracking();
}
