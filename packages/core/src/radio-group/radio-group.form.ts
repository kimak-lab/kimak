// Form helpers of the radio group that the platform does not offer yet: the lookup of the hidden
// inputs the items render, and the implicit submission a native radio performs on Enter.

/** The prefix of the ref name each item's hidden input registers under (`hiddenInput:<value>`). */
const HIDDEN_INPUT_REF = "hiddenInput:";

/** The ref name of the hidden input of the item `value`. */
export function getRadioGroupHiddenInputRef(value: string): string {
  return `${HIDDEN_INPUT_REF}${value}`;
}

/**
 * The mounted hidden inputs of a radio group, with the value of the item each belongs to. Read
 * from the service's refs, so nested groups and inputs moved out of the root are no concern.
 */
export function getRadioGroupHiddenInputs(
  refs: Record<string, HTMLElement | null>,
): Array<[value: string, input: HTMLInputElement]> {
  const inputs: Array<[string, HTMLInputElement]> = [];
  for (const [name, node] of Object.entries(refs)) {
    if (node && name.startsWith(HIDDEN_INPUT_REF)) {
      inputs.push([name.slice(HIDDEN_INPUT_REF.length), node as HTMLInputElement]);
    }
  }
  return inputs;
}

/** The input types whose presence stops a form without a submit button from submitting on Enter. */
const BLOCKING_INPUT_TYPES = new Set([
  "text",
  "search",
  "url",
  "tel",
  "email",
  "password",
  "date",
  "month",
  "week",
  "time",
  "datetime-local",
  "number",
]);

function isSubmitButton(element: Element): element is HTMLButtonElement | HTMLInputElement {
  const type = (element as HTMLButtonElement | HTMLInputElement).type;
  if (element.localName === "button") return type === "submit";
  return element.localName === "input" && (type === "submit" || type === "image");
}

/**
 * Submits `form` the way a browser does when the user presses Enter in one of its fields (the
 * HTML "implicit submission" algorithm): it clicks the form's first submit button unless that
 * button is disabled; a form without a submit button is submitted directly, with validation,
 * unless it has more than one text-like field.
 *
 * A native radio submits its form this way on Enter. The radio items are buttons, whose Enter
 * must be prevented so it does not check them, so they call this instead.
 *
 * @example
 * ```ts
 * if (event.key === "Enter") {
 *   event.preventDefault();
 *   submitFormImplicitly(hiddenInput?.form);
 * }
 * ```
 */
export function submitFormImplicitly(form: HTMLFormElement | null | undefined): void {
  if (!form) return;
  const elements = Array.from(form.elements);
  const submitter = elements.find(isSubmitButton);
  if (submitter) {
    if (!submitter.matches(":disabled")) submitter.click();
    return;
  }
  const blocking = elements.filter(
    (element) =>
      element.localName === "input" &&
      BLOCKING_INPUT_TYPES.has((element as HTMLInputElement).type),
  );
  if (blocking.length > 1 || typeof form.requestSubmit !== "function") return;
  form.requestSubmit();
}
