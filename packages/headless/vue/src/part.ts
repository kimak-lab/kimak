import { inject, provide, type Component, type InjectionKey, type PropType } from "vue";

/**
 * Prop definition for a boolean that stays `undefined` when it is absent.
 *
 * Vue casts a missing `Boolean` prop to `false`. Machine props need
 * `undefined` instead, so the machine applies its own default and a
 * controlled prop (`open`) stays uncontrolled until the consumer sets it.
 *
 * @example
 * ```ts
 * props: { open: optionalBoolean, disabled: optionalBoolean }
 * ```
 */
export const optionalBoolean = {
  type: Boolean as PropType<boolean | undefined>,
  default: undefined,
} as const;

/**
 * Prop definition for `as`, the host tag of a part. Each part falls back to
 * its own default tag (`props.as ?? "button"`).
 *
 * @example
 * ```ts
 * props: { as: asProp<ButtonAs>() }
 * ```
 */
export function asProp<TTag extends string = string>(): PropType<TTag | undefined> {
  // A generic tag union is not comparable to `StringConstructor` until it is
  // instantiated, so the cast goes through `unknown`.
  return String as unknown as PropType<TTag | undefined>;
}

/**
 * Prop definition for the `as` of a part that may also render a component, such as a router
 * link (`<BreadcrumbLink :as="RouterLink" to="/docs">`), with the part's default tag. Parts that
 * only make sense as an element use {@link asProp}.
 *
 * @param tag - The tag the part renders when `as` is omitted.
 *
 * @example
 * ```ts
 * props: { as: asComponentProp("a") }
 * ```
 */
export function asComponentProp(tag: string) {
  return {
    type: [String, Object, Function] as PropType<string | Component>,
    default: tag,
  };
}

/** Vue prop definitions every part declares. Spread them into `props`. */
export const partProps = {
  /** Host tag. Adapter-local composition, not a portable contract. */
  as: asProp(),
} as const;

/**
 * Vue prop definitions of a presence part (one listed in `spec.presence.parts`).
 * Spread them into `props` and pass `forceMount` to `usePresence`.
 */
export const presencePartProps = {
  ...partProps,
  /** Keep the part mounted while closed. */
  forceMount: optionalBoolean,
} as const;

/** Props every part accepts. */
export interface PartProps {
  /**
   * Host tag, such as `as="a"` or `as="span"`. Adapter-local composition, not
   * a portable contract. Each part documents its default tag.
   */
  as?: string;
}

/** Props of a presence part, one that mounts only while its component is open. */
export interface PresencePartProps extends PartProps {
  /**
   * Keep the part mounted while closed, for example to animate it with an
   * external library or to keep it in the DOM for search.
   * @default false
   */
  forceMount?: boolean;
}

/**
 * Creates the context a Root provides to its parts.
 *
 * The returned `use` throws `[kimak] <Name> parts must be wrapped in <Name>Root`
 * when a part renders outside its Root, so the mistake shows up at once
 * instead of as an `undefined` read later.
 *
 * @param name The component's PascalCase name, such as `"Popover"`.
 * @returns `[provide, use]`: call `provide` once in the Root's `setup()` with a
 * value that never changes identity, and `use` in each part's `setup()`.
 *
 * @example
 * ```ts
 * const [providePopoverContext, usePopoverContext] = createPartContext<PopoverContext>("Popover");
 * ```
 */
export function createPartContext<TValue>(
  name: string,
): readonly [provideContext: (value: TValue) => void, useContext: () => TValue] {
  const key: InjectionKey<TValue> = Symbol(`kimak-${name}`);
  const provideContext = (value: TValue) => {
    provide(key, value);
  };
  const useContext = (): TValue => {
    const value = inject(key, null);
    if (value === null) {
      throw new Error(`[kimak] ${name} parts must be wrapped in ${name}Root`);
    }
    return value;
  };
  return [provideContext, useContext] as const;
}
