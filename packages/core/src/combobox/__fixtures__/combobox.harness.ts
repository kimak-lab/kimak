import {
  connectField,
  createFieldControlSelector,
  createFieldMachine,
  type FieldProps,
  type FieldService,
} from "../../field/index.js";
import { composeRefs } from "../../merge-props.js";
import { identityPropTypes } from "../../normalize.js";
import type { Dict } from "../../types.js";
import { connectCombobox, type ComboboxApi } from "../combobox.connect.js";
import { trackCombobox } from "../combobox.effects.js";
import { bindComboboxFieldControl } from "../combobox.field.js";
import { filterComboboxItems } from "../combobox.filter.js";
import { trackComboboxInput } from "../combobox.input.js";
import { createComboboxMachine, isComboboxOpen } from "../combobox.machine.js";
import type { ComboboxProps } from "../combobox.types.js";

/** What a test describes: the nodes of a list, rendered the way a consumer would render them. */
export type ComboboxNode =
  | {
      type: "item";
      value: string;
      label: string;
      disabled?: boolean;
      textValue?: string;
    }
  | { type: "group"; id: string; label: string; items: ComboboxNode[] }
  | { type: "separator"; id?: string };

/** A box of the page, for the `getBoundingClientRect` of an element. */
export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** The nodes most tests use: five fruits, one of them disabled, a group, and a separator. */
export function createComboboxNodes(): ComboboxNode[] {
  return [
    { type: "item", value: "apple", label: "Apple" },
    { type: "item", value: "banana", label: "Banana", disabled: true },
    { type: "item", value: "cherry", label: "Cherry" },
    { type: "separator", id: "after-cherry" },
    {
      type: "group",
      id: "berries",
      label: "Berries",
      items: [
        { type: "item", value: "blueberry", label: "Blueberry" },
        { type: "item", value: "cranberry", label: "Cranberry" },
      ],
    },
    { type: "item", value: "plum", label: "Plum" },
  ];
}

/** The options of the nodes, as the `items` prop of the combobox takes them. */
export function nodesToItems(nodes: ComboboxNode[]): Array<{
  value: string;
  label: string;
  disabled?: boolean;
}> {
  return nodes.flatMap((node) => {
    if (node.type === "item") {
      return [
        {
          value: node.value,
          label: node.label,
          ...(node.disabled ? { disabled: true } : {}),
        },
      ];
    }
    return node.type === "group" ? nodesToItems(node.items) : [];
  });
}

/** A field around the combobox: its label, description, and error are rendered by the harness. */
export interface HarnessField {
  props?: FieldProps;
  /** The text of the field's label. Omit it to render none. */
  label?: string;
  /** The text of the field's description. Omit it to render none. */
  description?: string;
  /** The text of the field's error. Rendered always: the control references it only while invalid. */
  error?: string;
}

export interface HarnessOptions {
  /** Props of the combobox. @default `{ id: "fruit" }` */
  props?: Partial<ComboboxProps>;
  /** The nodes of the list, before the consumer filters them. */
  nodes?: ComboboxNode[];
  /** Where the control is mounted. @default document.body */
  page?: HTMLElement;
  /** The box of the control. */
  controlBox?: Box;
  /** The box of the positioner and content. */
  contentBox?: Box;
  /** Renders the combobox inside a field. */
  field?: HarnessField;
  /**
   * Keeps a closed popup's elements mounted, as an exit animation does: `trackCombobox` stops
   * when the list closes, but the parts stay in the DOM until `finishExit()`.
   * @default false
   */
  keepMounted?: boolean;
  /**
   * Whether the consumer filters the nodes by the text while `api.filtering`. Turn it off to
   * render every node always.
   * @default true
   */
  filter?: boolean;
  /** The text of the empty message. @default "No results" */
  emptyText?: string;
  /** Renders the trigger button. @default true */
  trigger?: boolean;
  /** Renders the clear button while there is something to clear. @default true */
  clear?: boolean;
  /** The `aria-label` of the list, which has no field label to take its name from. @default "Fruits" */
  listLabel?: string;
}

interface Bound {
  element: HTMLElement;
  getProps: () => Dict;
  previousKeys: Set<string>;
}

interface Mounted {
  element: HTMLElement;
  bounds: Bound[];
  unrefs: Array<() => void>;
  children?: Map<string, Mounted>;
}

const EVENT_NAMES = [
  ["click", "onClick"],
  ["keydown", "onKeyDown"],
  ["keyup", "onKeyUp"],
  ["pointermove", "onPointerMove"],
  ["pointerleave", "onPointerLeave"],
  ["pointerenter", "onPointerEnter"],
  ["pointerdown", "onPointerDown"],
  ["mousedown", "onMouseDown"],
  ["focus", "onFocus"],
  ["blur", "onBlur"],
  ["input", "onInput"],
] as const;

/** The attribute a prop of the kernel dialect is written as, when it differs from its name. */
const ATTRIBUTE_NAMES: Record<string, string> = {
  tabIndex: "tabindex",
  autoComplete: "autocomplete",
  autoCorrect: "autocorrect",
  spellCheck: "spellcheck",
  readOnly: "readonly",
  htmlFor: "for",
};

/** Enumerated attributes: `false` is a value of their own, not an absent attribute. */
const ENUMERATED = new Set(["spellCheck"]);

/** A `DOMRect` for a box. */
export function rect({ x, y, width, height }: Box): DOMRect {
  return {
    x,
    y,
    width,
    height,
    left: x,
    top: y,
    right: x + width,
    bottom: y + height,
    toJSON: () => ({}),
  };
}

function applyProps(bound: Bound, props: Dict): void {
  const { element, previousKeys } = bound;
  const keys = new Set<string>();
  for (const [key, value] of Object.entries(props)) {
    if (key === "ref" || /^on[A-Z]/.test(key)) continue;
    keys.add(key);
    // The text of an input is controlled, as in React: the live value follows the state.
    if (key === "value" && element instanceof HTMLInputElement) {
      const next = value === undefined || value === null ? "" : String(value);
      if (element.value !== next) element.value = next;
      continue;
    }
    // The initial value of an input is set once: its live value belongs to `trackComboboxInput`.
    if (key === "defaultValue") {
      if (previousKeys.size === 0 && value !== undefined) {
        element.setAttribute("value", String(value));
      }
      continue;
    }
    if (key === "style") {
      const style = value as Record<string, string | number | undefined>;
      for (const [name, entry] of Object.entries(style)) {
        const property = name.startsWith("--")
          ? name
          : name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
        if (entry === undefined) element.style.removeProperty(property);
        else element.style.setProperty(property, String(entry));
      }
      continue;
    }
    const attribute = ATTRIBUTE_NAMES[key] ?? key;
    if (value === undefined || value === null) element.removeAttribute(attribute);
    else if (typeof value === "boolean") {
      if (key.startsWith("aria-") || ENUMERATED.has(key)) {
        element.setAttribute(attribute, String(value));
      } else if (value) element.setAttribute(attribute, "");
      else element.removeAttribute(attribute);
    } else element.setAttribute(attribute, String(value));
  }
  for (const key of previousKeys) {
    if (!keys.has(key) && key !== "defaultValue" && key !== "value") {
      element.removeAttribute(ATTRIBUTE_NAMES[key] ?? key);
    }
  }
  bound.previousKeys = keys;
}

/** The nodes the consumer renders: all of them, or those that match the text. */
function filterNodes(nodes: ComboboxNode[], text: string): ComboboxNode[] {
  const result: ComboboxNode[] = [];
  for (const node of nodes) {
    if (node.type === "item") {
      if (filterComboboxItems([node], text).length > 0) result.push(node);
    } else if (node.type === "group") {
      const items = filterNodes(node.items, text);
      if (items.length > 0) result.push({ ...node, items });
    } else if (result.length > 0 && result[result.length - 1]?.type !== "separator") {
      result.push(node);
    }
  }
  // A separator at an end separates nothing.
  while (result[result.length - 1]?.type === "separator") result.pop();
  while (result[0]?.type === "separator") result.shift();
  return result;
}

const keyOf = (node: ComboboxNode, index: number): string =>
  node.type === "item"
    ? `item:${node.value}`
    : node.type === "group"
      ? `group:${node.id}`
      : `separator:${node.id ?? index}`;

/**
 * Mounts a combobox the way an adapter does, so the handlers have a real DOM to read and real
 * events to react to: the control, the input, the buttons, and the hidden inputs are always
 * there (the clear button while there is something to clear), the positioner, the content, the
 * list, and the empty message are rendered while the popup is open, the items are the ones the
 * consumer renders for the text (`api.filtering` and `api.inputValue`, through the filter
 * helper), the part props are written onto the elements on every change, the handlers are called
 * with the DOM events, `trackCombobox` runs while the list is open, and `trackComboboxInput`
 * runs while the harness is mounted. Listeners are attached to the elements themselves, so
 * `focus` does not bubble, as in Vue and Svelte.
 */
export function mountCombobox(options: HarnessOptions = {}) {
  let nodes = options.nodes ?? createComboboxNodes();
  const page = options.page ?? document.body;
  const controlBox = options.controlBox ?? { x: 100, y: 100, width: 240, height: 32 };
  const contentBox = options.contentBox ?? { x: 100, y: 136, width: 240, height: 300 };
  const emptyText = options.emptyText ?? "No results";
  const items = new Map<string, HTMLElement>();
  const fixed: Bound[] = [];
  const fixedRefs: Array<() => void> = [];
  const popup = new Set<Bound>();
  const popupRefs: Array<() => void> = [];
  const extras: HTMLElement[] = [];

  // A field around the combobox: its props are the field's binding applied on every sync.
  let fieldService: FieldService | null = null;
  const comboboxProps = (): ComboboxProps => ({ id: "fruit", ...options.props });
  let currentProps = comboboxProps();
  let fieldAttrs: Dict = {};
  const applyField = (): void => {
    if (!fieldService) return;
    const binding = createFieldControlSelector(fieldService)(fieldService.getSnapshot());
    const result = bindComboboxFieldControl(binding, comboboxProps());
    currentProps = result.props;
    fieldAttrs = { ...result.attrs };
  };

  const create = (tag: string, text?: string): HTMLElement => {
    const element = document.createElement(tag);
    if (text !== undefined) element.textContent = text;
    return element;
  };

  const attach = (element: HTMLElement, getProps: () => Dict): Bound => {
    const entry: Bound = { element, getProps, previousKeys: new Set() };
    for (const [type, prop] of EVENT_NAMES) {
      element.addEventListener(type, (event) => {
        (entry.getProps()[prop] as ((event: Event) => void) | undefined)?.(event);
      });
    }
    applyProps(entry, getProps());
    return entry;
  };

  const callRef = (entry: Bound): (() => void) | undefined => {
    const ref = entry.getProps().ref as ((node: HTMLElement | null) => void) | undefined;
    if (!ref) return undefined;
    ref(entry.element);
    return () => ref(null);
  };

  const bindFixed = (element: HTMLElement, getProps: () => Dict): Bound => {
    const entry = attach(element, getProps);
    fixed.push(entry);
    const unref = callRef(entry);
    if (unref) fixedRefs.push(unref);
    return entry;
  };

  if (options.field) {
    fieldService = createFieldMachine({ id: "field", ...options.field.props });
    const field = fieldService;
    const fieldApi = () => connectField(field, identityPropTypes);
    if (options.field.label !== undefined) {
      const label = create("label", options.field.label);
      bindFixed(label, () => fieldApi().getLabelProps());
      page.append(label);
      extras.push(label);
    }
    if (options.field.description !== undefined) {
      const description = create("p", options.field.description);
      bindFixed(description, () => fieldApi().getDescriptionProps());
      page.append(description);
      extras.push(description);
    }
    if (options.field.error !== undefined) {
      const error = create("div", options.field.error);
      bindFixed(error, () => fieldApi().getErrorProps());
      page.append(error);
      extras.push(error);
    }
    applyField();
  }

  const service = createComboboxMachine(currentProps);
  const api = (): ComboboxApi => connectCombobox(service, identityPropTypes);

  // The control, the input, and the buttons are part of the page, not of the list: they outlive
  // every opening.
  const control = create("div");
  control.getBoundingClientRect = () => rect(controlBox);
  bindFixed(control, () => api().getControlProps());

  const input = document.createElement("input");
  bindFixed(input, () => {
    const props = api().getInputProps();
    const field = fieldAttrs as { ref?: (node: HTMLElement | null) => void } & Dict;
    return {
      ...props,
      ...Object.fromEntries(Object.entries(field).filter(([, value]) => value !== undefined)),
      ref: composeRefs(props.ref as (node: HTMLElement | null) => void, field.ref),
    };
  });
  const hiddenInput = document.createElement("input");
  bindFixed(hiddenInput, () => api().getHiddenInputProps());
  control.append(input, hiddenInput);

  let trigger: HTMLButtonElement | null = null;
  if (options.trigger !== false) {
    trigger = document.createElement("button");
    trigger.textContent = "v";
    bindFixed(trigger, () => ({ ...api().getTriggerProps(), "aria-label": "Show options" }));
    control.append(trigger);
  }

  // The clear button is a presence part: it is in the DOM while there is something to clear.
  let clearButton: HTMLButtonElement | null = null;
  let clearUnref: (() => void) | undefined;
  let clearBound: Bound | undefined;
  // The hidden inputs of the selected values of a `multiple` combobox, keyed by value.
  const valueInputs = new Map<string, { element: HTMLInputElement; bound: Bound }>();
  page.append(control);

  const syncClear = (): void => {
    const present = options.clear !== false && api().clearable;
    if (present && !clearButton) {
      clearButton = document.createElement("button");
      clearButton.textContent = "x";
      clearBound = attach(clearButton, () => ({
        ...api().getClearProps(),
        "aria-label": "Clear",
      }));
      clearUnref = callRef(clearBound);
      control.append(clearButton);
    } else if (!present && clearButton) {
      clearUnref?.();
      clearButton.remove();
      clearButton = null;
      clearBound = undefined;
    }
    if (clearBound) applyProps(clearBound, clearBound.getProps());
  };

  const syncValueInputs = (): void => {
    const wanted = api().hiddenInputValues;
    for (const [value, entry] of valueInputs) {
      if (wanted.includes(value)) continue;
      entry.element.remove();
      valueInputs.delete(value);
    }
    for (const value of wanted) {
      let entry = valueInputs.get(value);
      if (!entry) {
        const element = document.createElement("input");
        const bound = attach(element, () => api().getHiddenInputProps({ value }));
        control.append(element);
        entry = { element, bound };
        valueInputs.set(value, entry);
      }
      applyProps(entry.bound, entry.bound.getProps());
    }
  };

  let positioner: HTMLElement | null = null;
  let content: HTMLElement | null = null;
  let list: HTMLElement | null = null;
  let emptyElement: HTMLElement | null = null;
  let emptyBound: Bound | undefined;
  let emptyUnref: (() => void) | undefined;
  let stop: (() => void) | null = null;
  let stopInput: (() => void) | null = null;
  let inputForm = currentProps.form;
  const mountedItems = new Map<string, Mounted>();

  const bindPopup = (mounted: Mounted, element: HTMLElement, getProps: () => Dict): void => {
    const entry = attach(element, getProps);
    popup.add(entry);
    mounted.bounds.push(entry);
    const unref = callRef(entry);
    if (unref) {
      mounted.unrefs.push(unref);
      popupRefs.push(unref);
    }
  };

  const dispose = (mounted: Mounted): void => {
    for (const unref of mounted.unrefs) unref();
    for (const entry of mounted.bounds) popup.delete(entry);
    for (const child of mounted.children?.values() ?? []) dispose(child);
    mounted.element.remove();
  };

  const createNode = (node: ComboboxNode): Mounted => {
    const mounted: Mounted = { element: create("div"), bounds: [], unrefs: [] };
    switch (node.type) {
      case "item": {
        const text = create("span", node.label);
        mounted.element.append(text);
        items.set(node.value, mounted.element);
        bindPopup(mounted, mounted.element, () =>
          api().getItemProps({
            value: node.value,
            disabled: node.disabled,
            textValue: node.textValue,
          }),
        );
        bindPopup(mounted, text, () => api().getItemTextProps({ value: node.value }));
        break;
      }
      case "group": {
        const labelId = `${node.id}-label`;
        const label = create("div", node.label);
        mounted.element.append(label);
        mounted.children = new Map();
        bindPopup(mounted, mounted.element, () => api().getGroupProps({ labelId }));
        bindPopup(mounted, label, () => api().getLabelProps({ id: labelId }));
        break;
      }
      case "separator":
        bindPopup(mounted, mounted.element, () => api().getSeparatorProps());
        break;
      default: {
        const exhaustive: never = node;
        throw new Error(`Unknown node ${String(exhaustive)}`);
      }
    }
    return mounted;
  };

  /** Brings the children of `parent` to `wanted`, keeping the elements that stay, as a keyed list does. */
  const reconcile = (
    parent: HTMLElement,
    wanted: ComboboxNode[],
    mountedByKey: Map<string, Mounted>,
    offset: number,
  ): void => {
    const keys = new Set(wanted.map(keyOf));
    for (const [key, mounted] of mountedByKey) {
      if (keys.has(key)) continue;
      if (key.startsWith("item:")) items.delete(key.slice("item:".length));
      dispose(mounted);
      mountedByKey.delete(key);
    }
    wanted.forEach((node, index) => {
      const key = keyOf(node, index);
      let mounted = mountedByKey.get(key);
      if (!mounted) {
        mounted = createNode(node);
        mountedByKey.set(key, mounted);
      }
      if (node.type === "group" && mounted.children) {
        reconcile(mounted.element, node.items, mounted.children, 1);
      }
      const at = parent.children[index + offset];
      if (at !== mounted.element) parent.insertBefore(mounted.element, at ?? null);
    });
  };

  const visibleNodes = (): ComboboxNode[] => {
    const current = api();
    return options.filter === false || !current.filtering
      ? nodes
      : filterNodes(nodes, current.inputValue);
  };

  const mountPopup = (): void => {
    positioner = create("div");
    content = create("div");
    list = create("div");
    const box = contentBox;
    positioner.getBoundingClientRect = () => rect(box);
    content.getBoundingClientRect = () => rect(box);
    positioner.append(content);
    content.append(list);
    const popupMounted: Mounted = { element: positioner, bounds: [], unrefs: [] };
    bindPopup(popupMounted, positioner, () => api().getPositionerProps());
    bindPopup(popupMounted, content, () => api().getContentProps());
    bindPopup(popupMounted, list, () => {
      const props = api().getListProps();
      return props["aria-labelledby"] === undefined
        ? { ...props, "aria-label": options.listLabel ?? "Fruits" }
        : props;
    });
    document.body.append(positioner);
    reconcile(list, visibleNodes(), mountedItems, 0);
  };

  const unmountPopup = (): void => {
    stop?.();
    stop = null;
    emptyUnref?.();
    emptyUnref = undefined;
    if (emptyBound) popup.delete(emptyBound);
    emptyBound = undefined;
    emptyElement = null;
    for (const unref of popupRefs.splice(0)) unref();
    popup.clear();
    mountedItems.clear();
    items.clear();
    positioner?.remove();
    positioner = null;
    content = null;
    list = null;
  };

  const syncEmpty = (): void => {
    if (!content) return;
    const present = api().empty;
    if (present && !emptyElement) {
      emptyElement = create("div", emptyText);
      content.append(emptyElement);
      emptyBound = attach(emptyElement, () => api().getEmptyProps());
      popup.add(emptyBound);
      emptyUnref = callRef(emptyBound);
    } else if (!present && emptyElement) {
      emptyUnref?.();
      emptyUnref = undefined;
      if (emptyBound) popup.delete(emptyBound);
      emptyBound = undefined;
      emptyElement.remove();
      emptyElement = null;
    }
  };

  let syncing = false;
  let again = false;
  let destroyed = false;
  function syncAll(): void {
    if (destroyed) return;
    // A change that happens while syncing (an item that leaves, a close in a cleanup) is picked
    // up by another pass instead of a nested one.
    again = true;
    if (syncing) return;
    syncing = true;
    try {
      while (again) {
        again = false;
        const { context, props } = service.getSnapshot();
        const open = isComboboxOpen(context, props);
        if (open && !content) {
          mountPopup();
          stop = trackCombobox(service);
        } else if (open && content) {
          if (!stop) stop = trackCombobox(service);
          reconcile(list as HTMLElement, visibleNodes(), mountedItems, 0);
          syncEmpty();
          for (const entry of popup) applyProps(entry, entry.getProps());
        } else if (!open && content && options.keepMounted) {
          // The effects stop with the open state; the parts stay for the exit animation.
          stop?.();
          stop = null;
          for (const entry of popup) applyProps(entry, entry.getProps());
        } else if (!open && content) unmountPopup();
        for (const entry of fixed) applyProps(entry, entry.getProps());
        syncClear();
        syncValueInputs();
        if (stopInput && props.form !== inputForm) {
          stopInput();
          stopInput = trackComboboxInput(service);
        }
        inputForm = props.form;
      }
    } finally {
      syncing = false;
    }
  }

  service.subscribe(syncAll);
  fieldService?.subscribe(() => {
    applyField();
    service.setProps(currentProps);
    service.flush();
    syncAll();
  });
  syncAll();
  stopInput = trackComboboxInput(service);

  return {
    service,
    control,
    input,
    trigger,
    /** The main hidden input. */
    hiddenInput,
    api,
    /** The clear button, `null` while there is nothing to clear. */
    clearButton: (): HTMLButtonElement | null => clearButton,
    /** The named hidden inputs of the selected values of a `multiple` combobox, in order. */
    valueInputs: (): HTMLInputElement[] => [...valueInputs.values()].map((entry) => entry.element),
    /** The field service, when the harness renders a field. */
    field: fieldService,
    /** The elements the field rendered: the label, the description, and the error. */
    fieldElements: extras,
    /** The popup surface, `null` while the list is closed. */
    content: () => content,
    positioner: () => positioner,
    list: () => list,
    /** The empty message, `null` while it is not rendered. */
    empty: () => emptyElement,
    isOpen: () => isComboboxOpen(service.getSnapshot().context, service.getSnapshot().props),
    /** The element of an item. */
    item: (value: string): HTMLElement => {
      const element = items.get(value);
      if (!element) throw new Error(`No item "${value}" is mounted`);
      return element;
    },
    /** The values of the items that are mounted, in DOM order. */
    values: (): string[] =>
      [...(list?.querySelectorAll("[data-value]") ?? [])].map(
        (element) => element.getAttribute("data-value") ?? "",
      ),
    /** The values of the items that carry `data-highlighted`, in DOM order. */
    highlighted: (): string[] =>
      [...document.querySelectorAll("[data-highlighted]")].map(
        (element) => element.getAttribute("data-value") ?? "",
      ),
    /** The text the input shows. */
    text: (): string => input.value,
    /**
     * Gives the combobox new props, as a parent does, and re-renders. With a field, the field's
     * binding is applied on top.
     */
    setProps: (props: Partial<ComboboxProps>): void => {
      options.props = { ...options.props, ...props };
      if (fieldService) applyField();
      else currentProps = comboboxProps();
      service.setProps(currentProps);
      service.flush();
      syncAll();
    },
    /** Gives the consumer other nodes to render, as a server answer does, and re-renders. */
    setNodes: (next: ComboboxNode[]): void => {
      nodes = next;
      syncAll();
    },
    /** Unmounts the closed popup, as the end of an exit animation does. */
    finishExit: (): void => {
      if (content && !isComboboxOpen(service.getSnapshot().context, service.getSnapshot().props)) {
        unmountPopup();
      }
    },
    /** Re-renders every mounted part, as an adapter does after a parent state change. */
    sync: syncAll,
    /** Stops `trackComboboxInput`, as unmounting the combobox does. */
    stopInput: (): void => {
      stopInput?.();
      stopInput = null;
    },
    /** Stops every effect and removes everything the harness added. */
    destroy: () => {
      destroyed = true;
      stopInput?.();
      unmountPopup();
      for (const unref of fixedRefs.splice(0)) unref();
      clearUnref?.();
      control.remove();
      for (const element of extras) element.remove();
    },
  };
}

export type ComboboxHarness = ReturnType<typeof mountCombobox>;

/** Dispatches a keyboard event on `target` (default: the focused element) and returns it. */
export function pressKey(
  key: string,
  init: KeyboardEventInit = {},
  target: Element = document.activeElement ?? document.body,
): KeyboardEvent {
  const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init });
  target.dispatchEvent(event);
  return event;
}

/** The slice of a pointer event the tests set. */
export interface PointerInit {
  pointerType?: string;
}

/** Dispatches a pointer or mouse event with a `pointerType`. */
export function pointer(
  type: "pointermove" | "pointerleave" | "pointerenter" | "pointerdown" | "mousedown",
  target: EventTarget,
  init: PointerInit = {},
): Event {
  const event = new MouseEvent(type, {
    bubbles: type !== "pointerenter" && type !== "pointerleave",
    cancelable: true,
    composed: true,
  });
  Object.defineProperty(event, "pointerType", { value: init.pointerType ?? "mouse" });
  target.dispatchEvent(event);
  return event;
}

/** The pointer moves over an element: enter, then move. */
export function hover(target: Element, init: PointerInit = {}): void {
  pointer("pointerenter", target, init);
  pointer("pointermove", target, init);
}

/**
 * Presses an element the way a mouse does: `pointerdown`, then `mousedown`. Returns whether the
 * press would have moved focus: `false` when either event was cancelled.
 */
export function press(target: Element): boolean {
  const down = pointer("pointerdown", target);
  const mouse = pointer("mousedown", target);
  return !down.defaultPrevented && !mouse.defaultPrevented;
}

/** Waits for the microtasks and the mutation observers a change queued. */
export function flush(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

/**
 * Types `text` into the input the way a user does, one character at a time: each one is a
 * `keydown`, an `input` event with the new text, and a `keyup`. The consumer's re-render and
 * the highlight follow after `await flush()`.
 */
export function typeText(combobox: ComboboxHarness, text: string): void {
  const { input } = combobox;
  if (document.activeElement !== input) input.focus();
  for (const character of text) {
    pressKey(character);
    input.value += character;
    input.dispatchEvent(new Event("input", { bubbles: true }));
  }
}

/** Replaces the text of the input, as a paste or a cut does, with one `input` event. */
export function setText(combobox: ComboboxHarness, text: string): void {
  const { input } = combobox;
  if (document.activeElement !== input) input.focus();
  input.value = text;
  input.dispatchEvent(new Event("input", { bubbles: true }));
}

/** Focuses the input and clicks it, as the pointer does. */
export function clickInput(combobox: ComboboxHarness): void {
  combobox.input.focus();
  combobox.input.click();
}
