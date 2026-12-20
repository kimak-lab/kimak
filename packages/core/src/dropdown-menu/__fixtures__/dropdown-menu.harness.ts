import { identityPropTypes } from "../../normalize.js";
import type { Dict } from "../../types.js";
import { connectDropdownMenu, type DropdownMenuApi } from "../dropdown-menu.connect.js";
import { trackDropdownMenu } from "../dropdown-menu.effects.js";
import {
  createDropdownMenuMachine,
  isDropdownMenuOpen,
  type DropdownMenuService,
} from "../dropdown-menu.machine.js";
import type { DropdownMenuCheckedState, DropdownMenuProps } from "../dropdown-menu.types.js";
import type { DropdownMenuVariant } from "../dropdown-menu.variant.js";

/** What a test describes: the nodes of a menu, rendered the way an adapter would render them. */
export type MenuNode =
  | {
      type: "item";
      id: string;
      label: string;
      disabled?: boolean;
      closeOnSelect?: boolean;
      textValue?: string;
      /** Renders the item as a link. */
      href?: string;
    }
  | {
      type: "checkbox";
      id: string;
      label: string;
      checked?: DropdownMenuCheckedState;
      disabled?: boolean;
      closeOnSelect?: boolean;
      onCheckedChange?: (checked: boolean) => void;
      /** The parent ignores the change: the item keeps showing what it showed. */
      keepState?: boolean;
    }
  | {
      type: "radio-group";
      id: string;
      value?: string;
      onValueChange?: (value: string) => void;
      keepState?: boolean;
      items: Array<{
        id: string;
        value: string;
        label: string;
        disabled?: boolean;
        closeOnSelect?: boolean;
      }>;
    }
  | { type: "group"; id: string; label: string; items: MenuNode[] }
  | { type: "separator" }
  | {
      type: "sub";
      /** The id of the submenu's service; its sub trigger is `<id>:sub-trigger`. */
      id: string;
      label: string;
      disabled?: boolean;
      props?: Partial<DropdownMenuProps>;
      items: MenuNode[];
    };

/**
 * What the harness needs of a menu's api: every part the two menus share. A component built on
 * the dropdown menu (Context Menu) passes its own `connect` and has another trigger and no arrow.
 */
export type HarnessApi = Omit<DropdownMenuApi, "getTriggerProps" | "getArrowProps">;

/** A box of the page, for the `getBoundingClientRect` of an element. */
export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** The nodes most tests use: items, a disabled item, a checkbox, radios, a group, and a submenu. */
export function createMenuNodes(): MenuNode[] {
  return [
    { type: "item", id: "copy", label: "Copy" },
    { type: "item", id: "cut", label: "Cut", disabled: true },
    { type: "item", id: "paste", label: "Paste" },
    { type: "checkbox", id: "hidden", label: "Show hidden", checked: false },
    {
      type: "radio-group",
      id: "size",
      value: "small",
      items: [
        { id: "small", value: "small", label: "Small" },
        { id: "large", value: "large", label: "Large" },
      ],
    },
    {
      type: "group",
      id: "share",
      label: "Share",
      items: [{ type: "item", id: "email", label: "Email" }],
    },
    { type: "separator" },
    {
      type: "sub",
      id: "more",
      label: "More",
      items: [
        { type: "item", id: "save-as", label: "Save as" },
        { type: "item", id: "export", label: "Export", disabled: true },
        { type: "item", id: "print", label: "Print" },
      ],
    },
    { type: "item", id: "delete", label: "Delete" },
  ];
}

export interface HarnessOptions {
  /** Props of the root menu. */
  props?: Partial<DropdownMenuProps>;
  /** The nodes of the menu. */
  nodes?: MenuNode[];
  /** The variant to connect the menu with. */
  variant?: DropdownMenuVariant;
  /** Connects a service (the root's or a submenu's). @default `connectDropdownMenu` with `variant` */
  connect?: (service: DropdownMenuService) => HarnessApi;
  /** Starts the effects of an open menu and returns their cleanup. @default `trackDropdownMenu` with `variant` */
  track?: (service: DropdownMenuService) => () => void;
  /**
   * The root menu's trigger, instead of the dropdown menu's button: its tag and the props of the
   * part, read on every change.
   */
  trigger?: { tag: string; getProps: (service: DropdownMenuService) => Dict };
  /** Renders a submenu's positioner into `body`, as a portal does. @default true */
  portalSubmenus?: boolean;
  /**
   * Keeps a closed menu's elements mounted, as an exit animation does: the effects stop when the
   * menu closes, but the parts stay in the DOM (with `data-state="closed"`) until `finishExit()`.
   * @default false
   */
  keepMounted?: boolean;
  /** Where the page is mounted. @default document.body */
  page?: HTMLElement;
  /** The trigger renders disabled. */
  triggerDisabled?: boolean;
  /** Renders no trigger, like a context menu. */
  noTrigger?: boolean;
  /** The box of the trigger. */
  triggerBox?: Box;
  /** The box of the root menu's positioner and content. */
  contentBox?: Box;
  /** The box of a submenu's positioner and content. */
  subContentBox?: Box;
}

/** A submenu of the harness: its service, its sub trigger, and its content while open. */
export interface HarnessSubmenu {
  service: DropdownMenuService;
  trigger: HTMLElement;
  content: () => HTMLElement | null;
  positioner: () => HTMLElement | null;
  isOpen: () => boolean;
  api: () => HarnessApi;
}

interface Bound {
  element: HTMLElement;
  getProps: () => Dict;
  previousKeys: Set<string>;
}

interface Level {
  service: DropdownMenuService;
  nodes: MenuNode[];
  parent: Level | null;
  positioner: HTMLElement | null;
  content: HTMLElement | null;
  stop: (() => void) | null;
  bound: Bound[];
  refs: Array<() => void>;
  api: () => HarnessApi;
  box: Box;
}

const EVENT_NAMES = [
  ["click", "onClick"],
  ["keydown", "onKeyDown"],
  ["keyup", "onKeyUp"],
  ["pointermove", "onPointerMove"],
  ["pointerleave", "onPointerLeave"],
  ["pointerenter", "onPointerEnter"],
  ["pointerdown", "onPointerDown"],
  ["pointerup", "onPointerUp"],
  ["pointercancel", "onPointerCancel"],
  ["contextmenu", "onContextMenu"],
  ["focus", "onFocus"],
  ["blur", "onBlur"],
] as const;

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
    const attribute = key === "tabIndex" ? "tabindex" : key;
    if (value === undefined || value === null) element.removeAttribute(attribute);
    else if (typeof value === "boolean") {
      if (key.startsWith("aria-")) element.setAttribute(attribute, String(value));
      else if (value) element.setAttribute(attribute, "");
      else element.removeAttribute(attribute);
    } else element.setAttribute(attribute, String(value));
  }
  for (const key of previousKeys) {
    if (!keys.has(key)) element.removeAttribute(key === "tabIndex" ? "tabindex" : key);
  }
  bound.previousKeys = keys;
}

/**
 * Mounts a dropdown menu the way an adapter does, so the handlers have a real DOM to read and
 * real events to react to: the trigger is always there, the positioner and the content are
 * rendered while a menu is open (submenus in `body`, as a portal does), the part props are
 * written onto the elements on every change, the handlers are called with the DOM events, and
 * `trackDropdownMenu` runs while a menu is open and stops when it closes. Checked state and the
 * radio value belong to the harness, as they belong to the parent in an app. Listeners are
 * attached to the elements themselves, so `focus` does not bubble, as in Vue and Svelte.
 */
export function mountDropdownMenu(options: HarnessOptions = {}) {
  const nodes = options.nodes ?? createMenuNodes();
  const variant = options.variant;
  const page = options.page ?? document.body;
  const portalSubmenus = options.portalSubmenus ?? true;
  const keepMounted = options.keepMounted ?? false;
  const triggerBox = options.triggerBox ?? { x: 100, y: 100, width: 80, height: 30 };
  const contentBox = options.contentBox ?? { x: 100, y: 134, width: 160, height: 300 };
  const subContentBox = options.subContentBox ?? { x: 262, y: 300, width: 140, height: 100 };
  const checked = new Map<string, DropdownMenuCheckedState>();
  const radios = new Map<string, string | undefined>();
  const levels: Level[] = [];
  const levelsById = new Map<string, Level>();
  const items = new Map<string, HTMLElement>();
  const submenus = new Map<string, HarnessSubmenu>();

  const createLevel = (
    service: DropdownMenuService,
    levelNodes: MenuNode[],
    parent: Level | null,
    box: Box,
  ): Level => {
    const level: Level = {
      service,
      nodes: levelNodes,
      parent,
      positioner: null,
      content: null,
      stop: null,
      bound: [],
      refs: [],
      api: () =>
        options.connect?.(service) ?? connectDropdownMenu(service, identityPropTypes, variant),
      box,
    };
    levels.push(level);
    return level;
  };

  /** Creates the service of every submenu up front: a service lives as long as the menu. */
  const collectSubmenus = (level: Level, list: MenuNode[]): void => {
    for (const node of list) {
      if (node.type === "group") collectSubmenus(level, node.items);
      if (node.type !== "sub") continue;
      const service = createDropdownMenuMachine({
        id: node.id,
        parent: level.service,
        dir: level.service.getSnapshot().props.dir,
        ...node.props,
      });
      const child = createLevel(service, node.items, level, subContentBox);
      levelsById.set(node.id, child);
      submenus.set(node.id, {
        service,
        trigger: document.createElement("div"),
        content: () => child.content,
        positioner: () => child.positioner,
        isOpen: () =>
          isDropdownMenuOpen(service.getSnapshot().context, service.getSnapshot().props),
        api: child.api,
      });
      collectSubmenus(child, node.items);
    }
  };

  const rootService = createDropdownMenuMachine({ id: "menu", ...options.props });
  const root = createLevel(rootService, nodes, null, contentBox);
  collectSubmenus(root, nodes);

  const bind = (
    level: Pick<Level, "bound" | "refs">,
    element: HTMLElement,
    getProps: () => Dict,
  ): void => {
    const bound: Bound = { element, getProps, previousKeys: new Set() };
    for (const [type, prop] of EVENT_NAMES) {
      element.addEventListener(type, (event) => {
        (bound.getProps()[prop] as ((event: Event) => void) | undefined)?.(event);
      });
    }
    applyProps(bound, getProps());
    const ref = getProps().ref as ((node: HTMLElement | null) => void) | undefined;
    if (ref) {
      ref(element);
      level.refs.push(() => ref(null));
    }
    level.bound.push(bound);
  };

  const create = (tag: string, text?: string): HTMLElement => {
    const element = document.createElement(tag);
    if (text !== undefined) element.textContent = text;
    return element;
  };

  const renderNodes = (level: Level, parentElement: HTMLElement, list: MenuNode[]): void => {
    const api = level.api;
    for (const node of list) {
      switch (node.type) {
        case "item": {
          const element = create(node.href ? "a" : "div", node.label);
          if (node.href) element.setAttribute("href", node.href);
          items.set(node.id, element);
          bind(level, element, () =>
            api().getItemProps({
              id: node.id,
              disabled: node.disabled,
              closeOnSelect: node.closeOnSelect,
              textValue: node.textValue,
            }),
          );
          parentElement.append(element);
          break;
        }
        case "checkbox": {
          if (!checked.has(node.id)) checked.set(node.id, node.checked ?? false);
          const element = create("div", node.label);
          items.set(node.id, element);
          bind(level, element, () =>
            api().getCheckboxItemProps({
              id: node.id,
              checked: checked.get(node.id),
              disabled: node.disabled,
              closeOnSelect: node.closeOnSelect,
              onCheckedChange: (next) => {
                node.onCheckedChange?.(next);
                if (!node.keepState) checked.set(node.id, next);
                syncAll();
              },
            }),
          );
          parentElement.append(element);
          break;
        }
        case "radio-group": {
          if (!radios.has(node.id)) radios.set(node.id, node.value);
          const group = create("div");
          bind(level, group, () => api().getRadioGroupProps());
          for (const radio of node.items) {
            const element = create("div", radio.label);
            items.set(radio.id, element);
            bind(level, element, () =>
              api().getRadioItemProps({
                id: radio.id,
                value: radio.value,
                groupValue: radios.get(node.id),
                disabled: radio.disabled,
                closeOnSelect: radio.closeOnSelect,
                onValueChange: (next) => {
                  node.onValueChange?.(next);
                  if (!node.keepState) radios.set(node.id, next);
                  syncAll();
                },
              }),
            );
            group.append(element);
          }
          parentElement.append(group);
          break;
        }
        case "group": {
          const group = create("div");
          const labelId = `${node.id}-label`;
          bind(level, group, () => api().getGroupProps({ labelId }));
          const label = create("div", node.label);
          bind(level, label, () => api().getLabelProps({ id: labelId }));
          group.append(label);
          renderNodes(level, group, node.items);
          parentElement.append(group);
          break;
        }
        case "separator": {
          const separator = create("div");
          bind(level, separator, () => api().getSeparatorProps());
          parentElement.append(separator);
          break;
        }
        case "sub": {
          const child = levelsById.get(node.id);
          const submenu = submenus.get(node.id);
          if (!child || !submenu) throw new Error(`No submenu "${node.id}"`);
          // The sub trigger is an item of this menu: it is mounted and unmounted with it.
          const trigger = create("div", node.label);
          submenu.trigger = trigger;
          items.set(`${node.id}:sub-trigger`, trigger);
          bind(level, trigger, () => child.api().getSubTriggerProps({ disabled: node.disabled }));
          parentElement.append(trigger);
          break;
        }
        default: {
          const exhaustive: never = node;
          throw new Error(`Unknown node ${String(exhaustive)}`);
        }
      }
    }
  };

  const mountLevel = (level: Level): void => {
    const isSub = Boolean(level.parent);
    const positioner = create("div");
    const content = create("div");
    const api = level.api;
    positioner.getBoundingClientRect = () => rect(level.box);
    content.getBoundingClientRect = () => rect(level.box);
    level.positioner = positioner;
    level.content = content;
    positioner.append(content);
    bind(level, positioner, () =>
      isSub ? api().getSubPositionerProps() : api().getPositionerProps(),
    );
    bind(level, content, () => (isSub ? api().getSubContentProps() : api().getContentProps()));
    renderNodes(level, content, level.nodes);
    if (isSub && !portalSubmenus && level.parent?.content) level.parent.content.append(positioner);
    else document.body.append(positioner);
    level.stop = options.track?.(level.service) ?? trackDropdownMenu(level.service, variant);
  };

  /** Stops the effects of a level and leaves its elements where they are. */
  const stopLevel = (level: Level): void => {
    level.stop?.();
    level.stop = null;
  };

  const unmountLevel = (level: Level): void => {
    level.stop?.();
    level.stop = null;
    for (const unref of level.refs.splice(0)) unref();
    level.bound.splice(0);
    level.positioner?.remove();
    level.positioner = null;
    level.content = null;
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
        // Parents first: a submenu's trigger only exists once its parent's content is mounted.
        for (const level of levels) {
          const { context, props } = level.service.getSnapshot();
          const open = isDropdownMenuOpen(context, props);
          const parentMounted = !level.parent || level.parent.content !== null;
          if (open && parentMounted && !level.content) mountLevel(level);
          else if (open && level.content && !level.stop) {
            // Opened again during the exit animation: the parts are still there.
            level.stop =
              options.track?.(level.service) ?? trackDropdownMenu(level.service, variant);
          } else if (!open && level.content && keepMounted) {
            stopLevel(level);
            for (const bound of level.bound) applyProps(bound, bound.getProps());
          } else if (!open && level.content) unmountLevel(level);
          else if (!parentMounted && level.content) unmountLevel(level);
          else if (level.content) {
            for (const bound of level.bound) applyProps(bound, bound.getProps());
          }
        }
        for (const bound of fixed.bound) applyProps(bound, bound.getProps());
      }
    } finally {
      syncing = false;
    }
  }

  // The trigger is part of the page, not of the menu: it outlives every opening.
  const fixed: Pick<Level, "bound" | "refs"> = { bound: [], refs: [] };
  let trigger: HTMLElement | null = null;
  if (!options.noTrigger) {
    trigger = create(options.trigger?.tag ?? "button", "Open menu");
    if (!options.trigger) trigger.setAttribute("type", "button");
    trigger.getBoundingClientRect = () => rect(triggerBox);
    const mountedTrigger = trigger;
    bind(
      fixed,
      mountedTrigger,
      () =>
        options.trigger?.getProps(rootService) ??
        connectDropdownMenu(rootService, identityPropTypes, variant).getTriggerProps({
          disabled: options.triggerDisabled,
        }),
    );
    page.append(mountedTrigger);
  }

  for (const level of levels) level.service.subscribe(syncAll);
  syncAll();

  return {
    service: rootService,
    trigger,
    api: root.api,
    /** The content of the root menu, `null` while it is closed. */
    content: () => root.content,
    positioner: () => root.positioner,
    isOpen: () =>
      isDropdownMenuOpen(rootService.getSnapshot().context, rootService.getSnapshot().props),
    /** The element of an item, checkbox item, or radio item (a sub trigger is `<id>:sub-trigger`). */
    item: (id: string): HTMLElement => {
      const element = items.get(id);
      if (!element) throw new Error(`No item "${id}" is mounted`);
      return element;
    },
    /** The submenu rendered by the `sub` node with this id. */
    sub: (id: string): HarnessSubmenu => {
      const submenu = submenus.get(id);
      if (!submenu) throw new Error(`No submenu "${id}"`);
      return submenu;
    },
    /** The ids of the elements that carry `data-highlighted`, in DOM order. */
    highlighted: (): string[] =>
      [...document.querySelectorAll("[data-highlighted]")].map((element) => element.id),
    /** Unmounts the parts of every closed menu, as the end of an exit animation does. */
    finishExit: () => {
      for (const level of [...levels].reverse()) {
        const { context, props } = level.service.getSnapshot();
        if (level.content && !isDropdownMenuOpen(context, props)) unmountLevel(level);
      }
    },
    /** Re-renders every mounted part, as an adapter does after a parent state change. */
    sync: syncAll,
    /** Stops every effect and removes everything the harness added. */
    destroy: () => {
      destroyed = true;
      for (const level of [...levels].reverse()) unmountLevel(level);
      for (const unref of fixed.refs.splice(0)) unref();
      trigger?.remove();
    },
  };
}

export type DropdownMenuHarness = ReturnType<typeof mountDropdownMenu>;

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
  x?: number;
  y?: number;
}

/** Dispatches a pointer event with `clientX` / `clientY` and a `pointerType`. */
export function pointer(
  type: "pointermove" | "pointerleave" | "pointerenter" | "pointerdown" | "pointerup",
  target: EventTarget,
  init: PointerInit = {},
): Event {
  const event = new MouseEvent(type, {
    bubbles: type !== "pointerenter" && type !== "pointerleave",
    cancelable: true,
    composed: true,
    clientX: init.x ?? 0,
    clientY: init.y ?? 0,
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

/** Opens the menu with the pointer: the trigger is focused and clicked. */
export function openWithPointer(menu: DropdownMenuHarness): void {
  menu.trigger?.focus();
  menu.trigger?.click();
}

/** Opens the menu the way a keyboard user does and returns the focused element. */
export function openWithKey(menu: DropdownMenuHarness, key = "ArrowDown"): Element | null {
  menu.trigger?.focus();
  pressKey(key);
  return document.activeElement;
}
