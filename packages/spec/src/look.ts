import type { AnatomyPart, AnatomyPartAttrs } from "./anatomy.js";
import type { LookContract } from "./types.js";

/** A look record keyed by prop name, as in `ComponentSpec.look`. */
export type LookRecord = Record<string, LookContract>;

/** The look entries of `TLook` whose `slot` is `TSlot`. */
type EntriesFor<TLook extends LookRecord, TSlot extends string> = {
  -readonly [K in keyof TLook as TLook[K]["slot"] extends TSlot ? K : never]: TLook[K];
};

/** An entry that is written even when its prop is omitted. */
type Reflected = { reflectDefault: true; default: string };

type ValueOf<TEntry extends LookContract> = TEntry["values"][number];

/** Flattens an intersection so editors show one object type. */
type Flatten<T> = { [K in keyof T]: T[K] };

/**
 * The input of an attrs helper: one optional key per look entry that targets the part, typed
 * from the entry's `values`.
 */
export type LookInput<TLook extends LookRecord, TSlot extends string> = {
  [K in keyof EntriesFor<TLook, TSlot>]?: ValueOf<EntriesFor<TLook, TSlot>[K]> | undefined;
};

/**
 * The output of an attrs helper: the anatomy attrs plus one data attribute per look entry that
 * targets the part. Entries that reflect their default are always present.
 */
export type LookAttrs<TLook extends LookRecord, TSlot extends string> = Flatten<
  AnatomyPartAttrs & {
    [
      K in keyof EntriesFor<TLook, TSlot> as EntriesFor<TLook, TSlot>[K] extends Reflected
        ? EntriesFor<TLook, TSlot>[K]["attr"]
        : never
    ]: ValueOf<EntriesFor<TLook, TSlot>[K]>;
  } & {
    [
      K in keyof EntriesFor<TLook, TSlot> as EntriesFor<TLook, TSlot>[K] extends Reflected
        ? never
        : EntriesFor<TLook, TSlot>[K]["attr"]
    ]?: ValueOf<EntriesFor<TLook, TSlot>[K]>;
  }
>;

/** An attrs helper built by `createPartAttrs`. */
export type PartAttrs<TLook extends LookRecord, TSlot extends string> = (
  input?: LookInput<TLook, TSlot>,
) => LookAttrs<TLook, TSlot>;

/**
 * Builds the look helper of one part: a function that returns the part's anatomy attrs
 * (`data-scope`, `data-slot`) plus one data attribute per `look` entry whose `slot` is the part.
 *
 * An entry's attribute is written when its input value is set, or, when the entry has
 * `reflectDefault`, with its `default` when the input is omitted. Entries that target other
 * parts are ignored, so a component can pass its whole look record to every part.
 *
 * @example
 * ```ts
 * const buttonAttrs = createPartAttrs(buttonAnatomy.root, buttonLook);
 * buttonAttrs({ variant: "outline" });
 * // { "data-scope": "button", "data-slot": "root", "data-variant": "outline" }
 * ```
 */
export function createPartAttrs<
  TSlot extends string,
  TLook extends LookRecord = Record<never, never>,
>(part: AnatomyPart<TSlot>, look?: TLook): PartAttrs<TLook, TSlot> {
  const entries = Object.entries(look ?? {}).filter(([, entry]) => entry.slot === part.slot);

  return (input = {}) => {
    const values = input as Record<string, string | undefined>;
    const attrs: Record<string, string> = { ...part.attrs() };
    for (const [prop, entry] of entries) {
      const value = values[prop] ?? (entry.reflectDefault ? entry.default : undefined);
      if (value !== undefined) attrs[entry.attr] = value;
    }
    return attrs as LookAttrs<TLook, TSlot>;
  };
}
