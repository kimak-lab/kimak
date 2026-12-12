// Readers over `ComponentSpec` for the reference blocks in components/spec. They only reshape what
// the spec says; anything a block shows must come from the spec, not from docs code.

import type {
  ComponentSpec,
  EventContract,
  KeyBinding,
  LookContract,
  PartContract,
  PropContract,
} from "@kimak/spec";

/** `button-group` → `ButtonGroup`. */
export function pascalCase(kebab: string): string {
  return kebab
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join("");
}

/** The part that takes the consumer's attributes of the root component (`spec.host`). */
export function hostSlot(spec: ComponentSpec): string {
  return spec.host ?? "root";
}

/**
 * The component that renders a part: `PopoverTrigger`, or the root component (`Button`) for
 * the `root` part and for the host part it bundles.
 */
export function partComponentName(spec: ComponentSpec, slot: string): string {
  return slot === "root" || slot === hostSlot(spec)
    ? pascalCase(spec.name)
    : `${pascalCase(spec.name)}${pascalCase(slot)}`;
}

/** The anatomy selector of a part, as `createAnatomy` builds it. */
export function partSelector(spec: ComponentSpec, slot: string): string {
  return `[data-scope="${spec.name}"][data-slot="${slot}"]`;
}

/** The parts in anatomy order. */
export function specParts(spec: ComponentSpec): [string, PartContract][] {
  return Object.entries(spec.parts);
}

export function specProps(spec: ComponentSpec): [string, PropContract][] {
  return Object.entries(spec.props);
}

export function specEvents(spec: ComponentSpec): [string, EventContract][] {
  return Object.entries(spec.events);
}

/** The look props whose attribute lands on `slot`. */
export function lookFor(spec: ComponentSpec, slot: string): [string, LookContract][] {
  return Object.entries(spec.look ?? {}).filter(([, look]) => look.slot === slot);
}

/** The value list of a TypeScript union of string literals (`'"a" | "b"'` → `["a", "b"]`). */
function literalUnion(type: string): string[] | undefined {
  const members = type.split("|").map((member) => member.trim());
  if (!members.every((member) => /^"[^"]*"$/.test(member))) return undefined;
  return members.map((member) => member.slice(1, -1));
}

const NON_STRING_DEFAULT = /^(?:true|false|null|undefined|-?\d+(?:\.\d+)?|\[.*\]|\{.*\})$/;

/**
 * A prop's default as readers type it. The spec writes a string default without quotes; this
 * puts them back when the prop's type is `string` or a union that lists the value.
 */
export function formatDefault(type: string, value: string): string {
  if (NON_STRING_DEFAULT.test(value) || /^["'`]/.test(value)) return value;
  const isString = type.trim() === "string" || type.includes(`"${value}"`);
  return isString ? `"${value}"` : value;
}

/** What the docs know about one `data-*` attribute of a part. */
export interface DataAttrInfo {
  name: string;
  /** The values the attribute takes, when the spec lists them. */
  values?: readonly string[];
  /** The value comes from a look prop: the prop name. */
  lookProp?: string;
  /** The attribute mirrors a boolean prop of the same name and is present while it is true. */
  flagOf?: string;
}

/**
 * Describes a part's `data-*` attributes from the spec: `data-state` from `dataStates`, look
 * attributes from `look`, and `data-<prop>` from a prop of the same name (a part prop first,
 * then a root prop). An attribute the spec says nothing more about gets only its name.
 */
export function dataAttrs(spec: ComponentSpec, slot: string, part: PartContract): DataAttrInfo[] {
  return part.dataAttrs.map((name) => {
    if (name === "data-state") return { name, values: part.dataStates };
    const look = Object.entries(spec.look ?? {}).find(
      ([, entry]) => entry.attr === name && entry.slot === slot,
    );
    if (look) return { name, values: look[1].values, lookProp: look[0] };
    const propName = name
      .slice("data-".length)
      .replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase());
    const found =
      findProp(part.props, propName) ??
      findProp(spec.props as Record<string, PropContract>, propName);
    if (!found) return { name };
    const [matchedName, prop] = found;
    if (prop.type === "boolean") return { name, flagOf: matchedName };
    return { name, values: literalUnion(prop.type) };
  });
}

/** Finds a prop by name, ignoring case: `data-readonly` belongs to the `readOnly` prop. */
function findProp(
  props: Record<string, PropContract> | undefined,
  name: string,
): [string, PropContract] | undefined {
  const wanted = name.toLowerCase();
  return Object.entries(props ?? {}).find(([key]) => key.toLowerCase() === wanted);
}

/** The keys of a binding as shown on keycaps (`["Shift", "Tab"]`). */
export function keyCaps(binding: KeyBinding): string[] {
  const keys = binding.key.split("+").map((key) => key.trim());
  if (binding.shift && !keys.includes("Shift")) keys.unshift("Shift");
  return keys;
}

/** A piece of spec prose, marked as code when it is a backtick span or an attribute token. */
export interface ProseSegment {
  text: string;
  code: boolean;
}

const CODE_TOKEN = /((?:aria|data)-[a-z-]+(?:=(?:"[^"]*"|[\w-]+))?|role=(?:"[^"]*"|[\w-]+))/g;

const BACKTICK_SPAN = /`([^`]+)`/g;

/** Splits plain text so attribute names and `role=…` tokens render as code. */
function attributeSegments(text: string): ProseSegment[] {
  return text
    .split(CODE_TOKEN)
    .filter((piece) => piece !== "")
    .map((piece) => ({ text: piece, code: /^(?:aria-|data-|role=)/.test(piece) }));
}

/**
 * Splits a spec sentence into prose and code. A backtick span is code, and so is an attribute
 * name (`aria-*`, `data-*`) or a `role=…` token written without backticks.
 */
export function proseSegments(text: string): ProseSegment[] {
  const segments: ProseSegment[] = [];
  let end = 0;
  for (const match of text.matchAll(BACKTICK_SPAN)) {
    segments.push(...attributeSegments(text.slice(end, match.index)));
    segments.push({ text: match[1] ?? "", code: true });
    end = match.index + match[0].length;
  }
  segments.push(...attributeSegments(text.slice(end)));
  return segments;
}
