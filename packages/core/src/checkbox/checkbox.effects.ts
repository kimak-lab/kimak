import { trackCheckableInput } from "../platform/form.js";
import { getCheckboxChecked, type CheckboxService } from "./checkbox.machine.js";

/**
 * Form participation for a mounted checkbox. Framework-agnostic.
 *
 * It hands the checkbox's hidden input to `trackCheckableInput`, which:
 *
 * - mirrors the checked state onto the hidden input (`checked` and `indeterminate`), so
 *   `FormData` holds the value while checked and native validation sees `required`;
 * - reports each user toggle the way a native checkbox does (bubbling `click`, `input`, and
 *   `change`), while changes through props, `setChecked`, or a form reset are mirrored silently;
 * - restores the initial state when the owning form is reset;
 * - moves focus to the root when native validation focuses the hidden input.
 *
 * Call it once the root and the hidden input are mounted, and again when the `form` prop changes
 * (the owning form is looked up once). Without a hidden input it does nothing.
 *
 * @returns A cleanup function that stops every effect.
 *
 * @example
 * ```ts
 * useLayoutEffect(() => trackCheckbox(service), [service, form]);
 * ```
 */
export function trackCheckbox(service: CheckboxService): () => void {
  const input = service.refs.hiddenInput as HTMLInputElement | null | undefined;
  if (!input) return () => {};

  const resolved = () => {
    const { context, props } = service.getSnapshot();
    return getCheckboxChecked(context, props);
  };

  return trackCheckableInput({
    input,
    getControl: () => service.refs.root,
    subscribe: service.subscribe,
    getChecked: () => resolved() === true,
    getIndeterminate: () => resolved() === "indeterminate",
    getLastToggle: () => service.getSnapshot().context.lastToggle,
    onReset: () => {
      service.send({ type: "RESET" });
    },
  });
}
