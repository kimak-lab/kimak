import { getNextListValue, type ListKeyEvent } from "../platform/list-navigation.js";
import type { ComboboxController } from "./combobox.controller.js";
import {
  findComboboxItem,
  getComboboxItemText,
  getComboboxItemValue,
  getComboboxItemsRoot,
  queryComboboxItems,
} from "./combobox.dom.js";
import { getComboboxInputValue, getComboboxValue, isComboboxOpen } from "./combobox.machine.js";
import { comboboxDefaults } from "./combobox.types.js";

/** The slice of a DOM keyboard event that the input handler reads. */
export interface ComboboxKeyEvent extends ListKeyEvent {
  /** Set while an input method composes text: its Enter, Escape, and arrows belong to it. */
  isComposing?: boolean;
  /** `229` while an input method composes text, in the browsers that do not set `isComposing`. */
  keyCode?: number;
  preventDefault: () => void;
}

/** The slice of a DOM input event that the input handler reads. */
export interface ComboboxInputEvent {
  target: EventTarget | null;
}

/** The slice of a DOM focus event that the input handler reads. */
export interface ComboboxFocusEvent {
  /** The element that receives focus (`blur`) or lost it (`focus`), or `null`. */
  relatedTarget?: EventTarget | null;
}

/** The handlers of the input. Focus never leaves it, so every key arrives here. */
export interface ComboboxInputHandlers {
  /** The arrow keys, Enter, Escape, Tab, and Backspace. Characters are the input event's business. */
  onKeyDown: (event: ComboboxKeyEvent) => void;
  /** The user edited the text (`input`, not `change`: it fires on every edit). */
  onInput: (event: ComboboxInputEvent) => void;
  /** The input received focus. */
  onFocus: (event: ComboboxFocusEvent) => void;
  /** The input lost focus. It is ignored while focus moves inside the control or the popup. */
  onBlur: (event: ComboboxFocusEvent) => void;
  /** A click on the input opens the list, with `openOnClick`. */
  onClick: (event: ComboboxFocusEvent) => void;
}

/** Creates the handlers of the input. */
export function createInputHandlers(controller: ComboboxController): ComboboxInputHandlers {
  const { service } = controller;

  /** Chooses the highlighted item. Returns whether there was one to choose. */
  const chooseHighlighted = (): boolean => {
    const { context } = service.getSnapshot();
    const { highlightedValue } = context;
    if (highlightedValue === null) return false;
    const entry = controller.items.get(highlightedValue);
    const element = findComboboxItem(service, highlightedValue);
    if (!entry || entry.disabled || !element) return false;
    service.send({
      type: "SELECT",
      value: highlightedValue,
      label: entry.textValue ?? getComboboxItemText(element),
    });
    return true;
  };

  /** Moves the highlight to the next or previous enabled item. */
  const moveHighlight = (move: "next" | "prev"): void => {
    const { context, props } = service.getSnapshot();
    const values = queryComboboxItems(getComboboxItemsRoot(service)).map(getComboboxItemValue);
    const next = getNextListValue(values, context.highlightedValue, move, {
      loop: props.loopFocus ?? comboboxDefaults.loopFocus,
    });
    if (next !== null) service.send({ type: "HIGHLIGHT", value: next, source: "keyboard" });
  };

  return {
    onKeyDown(event) {
      const { context, props } = service.getSnapshot();
      // An input method that composes text uses these keys to choose among its candidates.
      if (event.isComposing || event.keyCode === 229) return;
      if (props.disabled || event.altKey || event.ctrlKey || event.metaKey) return;
      const open = isComboboxOpen(context, props);

      switch (event.key) {
        case "ArrowDown":
        case "ArrowUp": {
          // Shift extends the text selection natively.
          if (event.shiftKey || props.readOnly) return;
          event.preventDefault();
          const up = event.key === "ArrowUp";
          if (open) moveHighlight(up ? "prev" : "next");
          else service.send({ type: "OPEN", entry: up ? "last" : "first" });
          return;
        }
        case "Enter":
          // Without a highlighted item Enter is not ours: the form submits as it would from a
          // plain text input.
          if (open && !event.shiftKey && chooseHighlighted()) event.preventDefault();
          return;
        case "Escape": {
          if (open) {
            if (!(props.closeOnEscape ?? comboboxDefaults.closeOnEscape)) return;
            event.preventDefault();
            service.send({ type: "CLOSE" });
            return;
          }
          if (props.readOnly) return;
          const hasText = getComboboxInputValue(context, props) !== "";
          const hasValue = !props.multiple && getComboboxValue(context, props).length > 0;
          // Nothing to clear: Escape belongs to whatever is around the combobox (a dialog).
          if (!hasText && !hasValue) return;
          event.preventDefault();
          service.send({ type: "CLEAR", value: !props.multiple });
          return;
        }
        case "Tab":
          if (open) service.send({ type: "CLOSE", leaving: true });
          return;
        case "Backspace":
          if (
            props.multiple &&
            !props.readOnly &&
            getComboboxInputValue(context, props) === "" &&
            getComboboxValue(context, props).length > 0
          ) {
            service.send({ type: "REMOVE_LAST" });
          }
          return;
        default:
          return;
      }
    },
    onInput(event) {
      const input = event.target as HTMLInputElement | null;
      if (!input || typeof input.value !== "string") return;
      service.send({ type: "INPUT", value: input.value });
    },
    onFocus() {
      service.send({ type: "FOCUS" });
    },
    onBlur(event) {
      const related = event.relatedTarget;
      const { control, content } = service.refs;
      // Focus that moves to a button of the control or into the popup stays inside the combobox.
      if (related instanceof Node && (control?.contains(related) || content?.contains(related))) {
        return;
      }
      service.send({ type: "BLUR" });
    },
    onClick() {
      const { context, props } = service.getSnapshot();
      if (props.disabled || props.readOnly) return;
      if (!(props.openOnClick ?? comboboxDefaults.openOnClick)) return;
      if (!isComboboxOpen(context, props)) service.send({ type: "OPEN", entry: "selected" });
    },
  };
}
