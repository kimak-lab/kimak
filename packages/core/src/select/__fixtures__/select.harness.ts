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
import { connectSelect, type SelectApi } from "../select.connect.js";
import { trackSelect } from "../select.effects.js";
import { bindSelectFieldControl } from "../select.field.js";
import { trackSelectInput } from "../select.input.js";
import { createSelectMachine, isSelectOpen } from "../select.machine.js";
import type { SelectProps } from "../select.types.js";

/** What a test describes: the nodes of a list, rendered the way an adapter would render them. */
export type SelectNode =
  | {
      type: "item";
      value: string;
      label: string;
      disabled?: boolean;
      textValue?: string;
    }
  | { type: "group"; id: string; label: string; items: SelectNode[] }
  | { type: "separator" };

/** A box of the page, for the `getBoundingClientRect` of an element. */
export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** The nodes most tests use: four fruits, one of them disabled, a group, and a separator. */
export function createSelectNodes(): SelectNode[] {
  return [
    { type: "item", value: "apple", label: "Apple" },
    { type: "item", value: "banana", label: "Banana", disabled: true },
    { type: "item", value: "cherry", label: "Cherry" },
    { type: "separator" },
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

/** A field around the select: its label, description, and error are rendered by the harness. */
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
  /** Props of the select. @default `{ id: "fruit" }` */
  props?: Partial<SelectProps>;
  /** The nodes of the list. */
  nodes?: SelectNode[];
  /** Where the trigger and the hidden input are mounted. @default document.body */
  page?: HTMLElement;
  /** The text shown while nothing is selected. @default "Pick a fruit" */
  placeholder?: string;
  /** The box of the trigger. */
  triggerBox?: Box;
  /** The box of the positioner and content. */
  contentBox?: Box;
  /** Renders the select inside a field. */
  field?: HarnessField;
  /**
   * Keeps a closed list's elements mounted, as an exit animation does: `trackSelect` stops when
   * the list closes, but the parts stay in the DOM until `finishExit()`.
   * @default false
   */
  keepMounted?: boolean;
}

interface Bound {
  element: HTMLElement;
  getProps: () => Dict;
  previousKeys: Set<string>;
}

const EVENT_NAMES = [
  ["click", "onClick"],
  ["keydown", "onKeyDown"],
  ["keyup", "onKeyUp"],
  ["pointermove", "onPointerMove"],
  ["pointerleave", "onPointerLeave"],
  ["pointerenter", "onPointerEnter"],
  ["pointerdown", "onPointerDown"],
  ["focus", "onFocus"],
  ["blur", "onBlur"],
] as const;

/** The attribute a prop of the kernel dialect is written as, when it differs from its name. */
const ATTRIBUTE_NAMES: Record<string, string> = {
  tabIndex: "tabindex",
  autoComplete: "autocomplete",
  htmlFor: "for",
};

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
    // The initial value of an input is set once: its live value belongs to `trackSelectInput`.
    if (key === "defaultValue") {
      if (previousKeys.size === 0 && value !== undefined)
        element.setAttribute("value", String(value));
      keys.add(key);
      continue;
    }
    keys.add(key);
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
      if (key.startsWith("aria-")) element.setAttribute(attribute, String(value));
      else if (value) element.setAttribute(attribute, "");
      else element.removeAttribute(attribute);
    } else element.setAttribute(attribute, String(value));
  }
  for (const key of previousKeys) {
    if (!keys.has(key) && key !== "defaultValue")
      element.removeAttribute(ATTRIBUTE_NAMES[key] ?? key);
  }
  bound.previousKeys = keys;
}

/**
 * Mounts a select the way an adapter does, so the handlers have a real DOM to read and real
 * events to react to: the trigger, its value, and the hidden input are always there, the
 * positioner and the content are rendered while the list is open, the part props are written
 * onto the elements on every change, the handlers are called with the DOM events,
 * `trackSelect` runs while the list is open, and `trackSelectInput` runs while the harness is
 * mounted. Listeners are attached to the elements themselves, so `focus` does not bubble, as in
 * Vue and Svelte.
 */
export function mountSelect(options: HarnessOptions = {}) {
  const nodes = options.nodes ?? createSelectNodes();
  const page = options.page ?? document.body;
  const placeholder = options.placeholder ?? "Pick a fruit";
  const triggerBox = options.triggerBox ?? { x: 100, y: 100, width: 120, height: 30 };
  const contentBox = options.contentBox ?? { x: 100, y: 134, width: 160, height: 300 };
  const items = new Map<string, HTMLElement>();
  const bound: Bound[] = [];
  const refs: Array<() => void> = [];
  const fixed: Bound[] = [];
  const fixedRefs: Array<() => void> = [];
  const extras: HTMLElement[] = [];

  // A field around the select: the select's props are the field's binding applied on every sync.
  let fieldService: FieldService | null = null;
  const selectProps = (): SelectProps => ({ id: "fruit", ...options.props });
  let currentProps = selectProps();
  let fieldAttrs: Dict = {};
  const applyField = (): void => {
    if (!fieldService) return;
    const binding = createFieldControlSelector(fieldService)(fieldService.getSnapshot());
    const result = bindSelectFieldControl(binding, selectProps());
    currentProps = result.props;
    fieldAttrs = { ...result.attrs };
  };

  const create = (tag: string, text?: string): HTMLElement => {
    const element = document.createElement(tag);
    if (text !== undefined) element.textContent = text;
    return element;
  };

  const bind = (
    list: Bound[],
    unrefs: Array<() => void>,
    element: HTMLElement,
    getProps: () => Dict,
  ): void => {
    const entry: Bound = { element, getProps, previousKeys: new Set() };
    for (const [type, prop] of EVENT_NAMES) {
      element.addEventListener(type, (event) => {
        (entry.getProps()[prop] as ((event: Event) => void) | undefined)?.(event);
      });
    }
    applyProps(entry, getProps());
    const ref = getProps().ref as ((node: HTMLElement | null) => void) | undefined;
    if (ref) {
      ref(element);
      unrefs.push(() => ref(null));
    }
    list.push(entry);
  };

  if (options.field) {
    fieldService = createFieldMachine({ id: "field", ...options.field.props });
    const field = fieldService;
    const fieldApi = () => connectField(field, identityPropTypes);
    if (options.field.label !== undefined) {
      const label = create("label", options.field.label);
      bind(fixed, fixedRefs, label, () => fieldApi().getLabelProps());
      page.append(label);
      extras.push(label);
    }
    if (options.field.description !== undefined) {
      const description = create("p", options.field.description);
      bind(fixed, fixedRefs, description, () => fieldApi().getDescriptionProps());
      page.append(description);
      extras.push(description);
    }
    if (options.field.error !== undefined) {
      const error = create("div", options.field.error);
      bind(fixed, fixedRefs, error, () => fieldApi().getErrorProps());
      page.append(error);
      extras.push(error);
    }
    applyField();
  }

  const service = createSelectMachine(currentProps);
  const api = (): SelectApi => connectSelect(service, identityPropTypes);

  // The trigger and its value are part of the page, not of the list: they outlive every opening.
  const trigger = create("button");
  trigger.setAttribute("type", "button");
  trigger.getBoundingClientRect = () => rect(triggerBox);
  const valueElement = create("span");
  const icon = create("span");
  icon.setAttribute("aria-hidden", "true");
  trigger.append(valueElement, icon);
  bind(fixed, fixedRefs, trigger, () => {
    const props = api().getTriggerProps();
    const field = fieldAttrs as { ref?: (node: HTMLElement | null) => void } & Dict;
    return {
      ...props,
      ...Object.fromEntries(Object.entries(field).filter(([, value]) => value !== undefined)),
      ref: composeRefs(props.ref as (node: HTMLElement | null) => void, field.ref),
    };
  });
  bind(fixed, fixedRefs, valueElement, () => api().getValueProps());
  const input = document.createElement("input");
  bind(fixed, fixedRefs, input, () => api().getHiddenInputProps());
  page.append(trigger, input);

  let positioner: HTMLElement | null = null;
  let content: HTMLElement | null = null;
  let stop: (() => void) | null = null;
  let stopInput: (() => void) | null = null;
  let inputForm = currentProps.form;

  const renderNodes = (parentElement: HTMLElement, list: SelectNode[]): void => {
    for (const node of list) {
      switch (node.type) {
        case "item": {
          const element = create("div");
          const text = create("span", node.label);
          element.append(text);
          items.set(node.value, element);
          bind(bound, refs, element, () =>
            api().getItemProps({
              value: node.value,
              disabled: node.disabled,
              textValue: node.textValue,
            }),
          );
          bind(bound, refs, text, () => api().getItemTextProps({ value: node.value }));
          parentElement.append(element);
          break;
        }
        case "group": {
          const group = create("div");
          const labelId = `${node.id}-label`;
          bind(bound, refs, group, () => api().getGroupProps({ labelId }));
          const label = create("div", node.label);
          bind(bound, refs, label, () => api().getLabelProps({ id: labelId }));
          group.append(label);
          renderNodes(group, node.items);
          parentElement.append(group);
          break;
        }
        case "separator": {
          const separator = create("div");
          bind(bound, refs, separator, () => api().getSeparatorProps());
          parentElement.append(separator);
          break;
        }
        default: {
          const exhaustive: never = node;
          throw new Error(`Unknown node ${String(exhaustive)}`);
        }
      }
    }
  };

  const mountList = (): void => {
    positioner = create("div");
    content = create("div");
    const box = options.contentBox ?? contentBox;
    positioner.getBoundingClientRect = () => rect(box);
    content.getBoundingClientRect = () => rect(box);
    positioner.append(content);
    bind(bound, refs, positioner, () => api().getPositionerProps());
    bind(bound, refs, content, () => api().getContentProps());
    renderNodes(content, nodes);
    document.body.append(positioner);
    stop = trackSelect(service);
  };

  const unmountList = (): void => {
    stop?.();
    stop = null;
    for (const unref of refs.splice(0)) unref();
    bound.splice(0);
    positioner?.remove();
    positioner = null;
    content = null;
  };

  let syncing = false;
  let again = false;
  let destroyed = false;
  function syncAll(): void {
    if (destroyed) return;
    // A change that happens while syncing (focus on mount, a close in a cleanup) is picked up by
    // another pass instead of a nested one.
    again = true;
    if (syncing) return;
    syncing = true;
    try {
      while (again) {
        again = false;
        const { context, props } = service.getSnapshot();
        const open = isSelectOpen(context, props);
        if (open && !content) mountList();
        else if (open && content && !stop) stop = trackSelect(service);
        else if (!open && content && options.keepMounted) {
          // The effects stop with the open state; the parts stay for the exit animation.
          stop?.();
          stop = null;
          for (const entry of bound) applyProps(entry, entry.getProps());
        } else if (!open && content) unmountList();
        else if (content) for (const entry of bound) applyProps(entry, entry.getProps());
        for (const entry of fixed) applyProps(entry, entry.getProps());
        const label = api().valueLabel ?? placeholder;
        if (valueElement.textContent !== label) valueElement.textContent = label;
        if (stopInput && props.form !== inputForm) {
          stopInput();
          stopInput = trackSelectInput(service);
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
    syncAll();
  });
  syncAll();
  stopInput = trackSelectInput(service);

  return {
    service,
    trigger,
    input,
    valueElement,
    icon,
    api,
    /** The field service, when the harness renders a field. */
    field: fieldService,
    /** The elements the field rendered: the label, the description, and the error. */
    fieldElements: extras,
    /** The content of the list, `null` while it is closed. */
    content: () => content,
    positioner: () => positioner,
    isOpen: () => isSelectOpen(service.getSnapshot().context, service.getSnapshot().props),
    /** The element of an item. */
    item: (value: string): HTMLElement => {
      const element = items.get(value);
      if (!element) throw new Error(`No item "${value}" is mounted`);
      return element;
    },
    /** The values of the items that carry `data-highlighted`, in DOM order. */
    highlighted: (): string[] =>
      [...document.querySelectorAll("[data-highlighted]")].map(
        (element) => element.getAttribute("data-value") ?? "",
      ),
    /**
     * Gives the select new props, as a parent does, and re-renders. With a field, the field's
     * binding is applied on top.
     */
    setProps: (props: Partial<SelectProps>): void => {
      options.props = { ...options.props, ...props };
      if (fieldService) applyField();
      else currentProps = selectProps();
      service.setProps(currentProps);
      service.flush();
      syncAll();
    },
    /** Unmounts the closed list, as the end of an exit animation does. */
    finishExit: (): void => {
      if (content && !isSelectOpen(service.getSnapshot().context, service.getSnapshot().props)) {
        unmountList();
      }
    },
    /** Re-renders every mounted part, as an adapter does after a parent state change. */
    sync: syncAll,
    /** Stops `trackSelectInput`, as unmounting the select does. */
    stopInput: (): void => {
      stopInput?.();
      stopInput = null;
    },
    /** Stops every effect and removes everything the harness added. */
    destroy: () => {
      destroyed = true;
      stopInput?.();
      unmountList();
      for (const unref of fixedRefs.splice(0)) unref();
      trigger.remove();
      input.remove();
      for (const element of extras) element.remove();
    },
  };
}

export type SelectHarness = ReturnType<typeof mountSelect>;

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

/** Dispatches the key up of a key on `target`. */
export function releaseKey(
  key: string,
  target: Element = document.activeElement ?? document.body,
): KeyboardEvent {
  const event = new KeyboardEvent("keyup", { key, bubbles: true, cancelable: true });
  target.dispatchEvent(event);
  return event;
}

/** The slice of a pointer event the tests set. */
export interface PointerInit {
  pointerType?: string;
}

/** Dispatches a pointer event with a `pointerType`. */
export function pointer(
  type: "pointermove" | "pointerleave" | "pointerenter" | "pointerdown",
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

/** Opens the list with the pointer: the trigger is focused and clicked. */
export function openWithPointer(select: SelectHarness): void {
  select.trigger.focus();
  select.trigger.click();
}

/** Opens the list the way a keyboard user does and returns the focused element. */
export function openWithKey(select: SelectHarness, key = "ArrowDown"): Element | null {
  select.trigger.focus();
  pressKey(key === "Space" ? " " : key);
  return document.activeElement;
}
