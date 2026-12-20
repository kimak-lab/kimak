import type { KeyBinding, KeyCode } from "@kimak/spec";
import type { UserEvent } from "@testing-library/user-event";

/** A key to press: a bare `KeyCode`, or a spec `KeyBinding` (only `code` and `shift` are read). */
export type PressTarget = KeyCode | Pick<KeyBinding, "code" | "shift">;

/** Options for `press`. */
export interface PressOptions {
  /**
   * The character typed for the `Character` key code.
   * @default "a"
   */
  character?: string;
}

/**
 * Presses the key of a spec keyboard binding with a `@testing-library/user-event` instance.
 * Holds Shift around the key when the binding sets `shift`.
 *
 * @example
 * ```ts
 * it.each(popoverSpec.keyboard)("$code on $slot: $then", async (binding) => {
 *   const user = userEvent.setup();
 *   // …focus binding.slot…
 *   await press(user, binding);
 * });
 * ```
 */
export async function press(
  user: UserEvent,
  target: PressTarget,
  options: PressOptions = {},
): Promise<void> {
  const binding = typeof target === "string" ? { code: target } : target;
  const keys = keyboardInput(binding.code, options.character ?? "a");
  await user.keyboard(binding.shift ? `{Shift>}${keys}{/Shift}` : keys);
}

/** The `user.keyboard()` description of one key code. */
function keyboardInput(code: KeyCode, character: string): string {
  switch (code) {
    case "Space":
      return " ";
    case "Enter":
    case "Escape":
    case "Tab":
    case "ArrowUp":
    case "ArrowDown":
    case "ArrowLeft":
    case "ArrowRight":
    case "Home":
    case "End":
    case "PageUp":
    case "PageDown":
    case "Backspace":
    case "Delete":
    case "F8":
      return `{${code}}`;
    case "Character":
      // `{` and `[` open key descriptors in user-event; doubling them types the literal.
      return character.replace(/[{[]/g, "$&$&");
    default: {
      const exhaustive: never = code;
      throw new Error(`[kimak] press: unhandled key code ${String(exhaustive)}`);
    }
  }
}
