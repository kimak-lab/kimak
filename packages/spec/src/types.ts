/** Text direction of a component and its children. */
export type Direction = "ltr" | "rtl";

/** Layout axis of a component, used by groups, separators, and arrow-key navigation. */
export type Orientation = "horizontal" | "vertical";

/**
 * Who renders a part. `"machine"` parts get their props from `connect()`; `"adapter"` parts
 * (portals, presence wrappers) exist only in the framework adapters.
 */
export type PartOwner = "machine" | "adapter";

/**
 * A physical key a keyboard binding responds to, named after `KeyboardEvent.code` where one
 * exists. `Character` stands for any printable character, used for typeahead rows.
 */
export type KeyCode =
  | "Space"
  | "Enter"
  | "Escape"
  | "Tab"
  | "ArrowUp"
  | "ArrowDown"
  | "ArrowLeft"
  | "ArrowRight"
  | "Home"
  | "End"
  | "PageUp"
  | "PageDown"
  | "Backspace"
  | "Delete"
  | "F8"
  | "Character";

/** Props every component spec accepts. */
export interface CommonProps {
  /**
   * The component id. The `root` part renders it as its own `id`, and every other part derives
   * its id from it as `<id>:<part>`. Adapters generate one when it is omitted.
   */
  id?: string;
  /**
   * Text direction.
   * @default "ltr"
   */
  dir?: Direction;
}

/** The contract of one anatomy part: what it renders and which attributes it can emit. */
export interface PartContract<TSlot extends string = string> {
  /** The part name, equal to its `data-slot` value and its key in the spec. */
  slot: TSlot;
  /** The default host element tag. */
  tag: string;
  /** The explicit `role` the part emits, when it has one. */
  role?: string;
  /** Defaults to `"machine"`. Adapter-owned parts are not emitted by `connect()`. */
  owner?: PartOwner;
  /** Every `data-*` attribute the part can emit, besides `data-scope` and `data-slot`. */
  dataAttrs: readonly string[];
  /** The values `data-state` can take. Required when `dataAttrs` lists `data-state`. */
  dataStates?: readonly string[];
  /** Every `aria-*` attribute the part can emit. */
  ariaAttrs?: readonly string[];
  /** One sentence that says what the part is, shown in the anatomy table. */
  description?: string;
  /**
   * Props that belong to this part rather than to the root, such as an item's `value` or a
   * content's `forceMount`. Adapter-local composition props (`render`, `as`) do not go here.
   */
  props?: Record<string, PropContract>;
  /** CSS custom properties the part sets, keyed by name (`--kimak-anchor-width`). */
  cssVars?: Record<string, string>;
}

/** The documented contract of one prop. */
export interface PropContract {
  /** The TypeScript type, written as it appears in the docs. */
  type: string;
  /** What the prop does, in full sentences. */
  description: string;
  /**
   * The default value. A string default is written without its quotes (`md`), anything else
   * as source (`false`, `8`, `[]`). The docs put the quotes back.
   */
  default?: string;
  /** The prop is the controlled half of a `value` / `defaultValue` / `on*Change` triple. */
  controlled?: boolean;
  /** The prop must be passed. */
  required?: boolean;
}

/** The documented contract of one event callback prop. */
export interface EventContract {
  /** The type of the value the callback receives. */
  payload: string;
  /** When the callback fires. */
  description: string;
}

/** One keyboard interaction: which key on which part, under which condition, does what. */
export interface KeyBinding<TSlot extends string = string> {
  /** The key as shown in the docs (`"Shift + Tab"`, `"Arrow Down"`). */
  key: string;
  /** The key code tests press. */
  code: KeyCode;
  /** The binding requires Shift, as Shift+Tab does. */
  shift?: boolean;
  /** The part that has focus when the key is pressed. */
  slot: TSlot;
  /** The condition under which the binding applies. */
  when: string;
  /** What happens. */
  then: string;
  /** The component calls `preventDefault()` on the key event. */
  preventDefault?: boolean;
}

/**
 * One look prop of product sugar (`variant`, `size`, `orientation`): its value list and the
 * data attribute it writes for the Tailwind recipe. Look vocabulary is never a machine prop.
 */
export interface LookContract<TSlot extends string = string> {
  /** The data attribute the attrs helper writes on the host element. */
  attr: `data-${string}`;
  /** The part that carries the attribute. */
  slot: TSlot;
  /** Every value the prop accepts. */
  values: readonly string[];
  /** The value the recipe applies when the prop is omitted. Must be one of `values`. */
  default?: string;
  /**
   * Write `default` to the DOM when the prop is omitted. Needed when a recipe selects on the
   * attribute, as Button Group does with `data-orientation`.
   */
  reflectDefault?: boolean;
  /** What the prop changes, in full sentences. */
  description: string;
}

/**
 * The full contract of a component: anatomy, props, events, keyboard, ARIA, and look
 * vocabulary. Docs tables, prop splitting, and adapter tests read it.
 */
export interface ComponentSpec<
  TParts extends string = string,
  TProp extends string = string,
  TEvent extends string = string,
> {
  /** The kebab-case component name, equal to its `data-scope`. */
  name: string;
  /**
   * `"machine"` components have a core machine and `connect()`. `"look"` components are
   * anatomy, recipe, and product sugar only.
   */
  kind: "machine" | "look";
  /** What the component is, in full sentences. */
  description: string;
  /** One contract per anatomy part, in anatomy order. */
  parts: Record<TParts, PartContract<TParts>>;
  /**
   * The part that takes the consumer's attributes and `ref` when the root component renders
   * more than its `root` part: the `<table>` inside the scroll container of `Table`, the
   * `<select>` inside the wrapper of `NativeSelect`. The root element is then reached through
   * a `rootProps` prop, listed in the root part's `props`.
   *
   * @default "root"
   */
  host?: TParts;
  /** Root props. */
  props: Record<TProp, PropContract>;
  /** Event callback props. */
  events: Record<TEvent, EventContract>;
  /** Every keyboard interaction. */
  keyboard: readonly KeyBinding<TParts>[];
  /** ARIA rules in plain language. */
  aria: readonly string[];
  /** Look props of product sugar, keyed by prop name (`variant`, `size`, `orientation`). */
  look?: Record<string, LookContract<TParts>>;
  /** Parts that mount and unmount with the open state and support exit animations. */
  presence?: {
    /** The parts that accept `forceMount`. */
    parts: readonly TParts[];
    /** Whether the parts stay mounted while closed by default. */
    forceMount: boolean;
  };
}
