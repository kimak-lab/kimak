import { isComboboxOpen, type ComboboxService } from "./combobox.machine.js";

/** The slice of a DOM event that the handlers of the popup and the buttons read. */
export interface PressEvent {
  /** `"pointerdown"` or `"mousedown"`. A missing type counts as a `pointerdown`. */
  type?: string;
  target: EventTarget | null;
  preventDefault: () => void;
}

/**
 * The handlers of the parts around the input. None of them takes focus, and none lets the press
 * that reaches it move focus away from the input.
 */
export interface ComboboxPressHandlers {
  /**
   * Keeps focus where it is: the default of the press is what moves it. Bound to both
   * `pointerdown` and `mousedown`, because a browser only keeps focus when it is the `mousedown`
   * that is cancelled, and not every browser still sends one after a cancelled `pointerdown`.
   */
  onPress: (event: PressEvent) => void;
  /** A press on the control that is not on the input: focus goes to the input and stays there. */
  onControlPress: (event: PressEvent) => void;
  /** Toggles the list and puts focus in the input. */
  onTriggerClick: (event: { currentTarget: EventTarget | null }) => void;
  /** Clears the text and the selection and puts focus in the input. */
  onClearClick: (event: { currentTarget: EventTarget | null }) => void;
}

/** Puts focus in the input without scrolling the page, when it is not there already. */
export function focusComboboxInput(service: ComboboxService): void {
  const input = service.refs.input;
  if (input && input.ownerDocument.activeElement !== input) input.focus({ preventScroll: true });
}

/** Creates the handlers of the control, the buttons, and the popup. */
export function createPressHandlers(service: ComboboxService): ComboboxPressHandlers {
  const isOpen = () => {
    const { context, props } = service.getSnapshot();
    return isComboboxOpen(context, props);
  };
  // Whether the list was open when the press that becomes the click began, `null` without a
  // press. The press focuses the input, which `openOnFocus` answers by opening the list, so the
  // click that follows must decide on the state the press found and not on the one it finds.
  let openAtPress: boolean | null = null;
  // A press is a `pointerdown` followed by a compatibility `mousedown`. The second one finds the
  // state the first one made, so only the first records.
  let pointerSeen = false;

  /** Takes what the press recorded: `null` for a click that no press led to (`click()`). */
  const takePress = (): boolean | null => {
    const recorded = openAtPress;
    openAtPress = null;
    pointerSeen = false;
    return recorded;
  };

  return {
    onPress(event) {
      event.preventDefault();
    },
    onControlPress(event) {
      const input = service.refs.input;
      // A press on the input is a press on the input: the caret goes where it was pressed.
      if (!input || (event.target instanceof Node && input.contains(event.target))) return;
      if (event.type === "mousedown" && pointerSeen) {
        pointerSeen = false;
      } else {
        pointerSeen = event.type !== "mousedown";
        openAtPress = isOpen();
      }
      event.preventDefault();
      if (!service.getSnapshot().props.disabled) focusComboboxInput(service);
    },
    onTriggerClick() {
      const open = takePress() ?? isOpen();
      const { props } = service.getSnapshot();
      if (props.disabled || props.readOnly) return;
      focusComboboxInput(service);
      service.send(open ? { type: "CLOSE" } : { type: "OPEN", entry: "selected" });
    },
    onClearClick() {
      takePress();
      const { props } = service.getSnapshot();
      if (props.disabled || props.readOnly) return;
      service.send({ type: "CLEAR", value: true });
      focusComboboxInput(service);
    },
  };
}
