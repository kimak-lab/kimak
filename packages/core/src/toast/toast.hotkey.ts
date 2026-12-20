/** A parsed shortcut: a key and the modifiers that must be held with it. */
export interface Hotkey {
  /** The key, as written (`F8`, `t`, `KeyT`, `/`). */
  key: string;
  /** Control must be held. */
  control: boolean;
  /** Alt (Option) must be held. */
  alt: boolean;
  /** Shift must be held. */
  shift: boolean;
  /** Meta (Command, the Windows key) must be held. */
  meta: boolean;
}

/** The slice of a keyboard event that {@link matchesHotkey} reads. */
export interface HotkeyEvent {
  key: string;
  code: string;
  ctrlKey: boolean;
  altKey: boolean;
  shiftKey: boolean;
  metaKey: boolean;
}

const MODIFIER_ALIASES: Record<string, "control" | "alt" | "shift" | "meta"> = {
  control: "control",
  ctrl: "control",
  alt: "alt",
  option: "alt",
  shift: "shift",
  meta: "meta",
  cmd: "meta",
  command: "meta",
};

/**
 * Parses a shortcut written as modifiers and a key joined by `+` (`F8`, `Alt+T`,
 * `Control+Shift+M`, `Control++`). Modifier names are case-insensitive; `Ctrl`, `Option`, `Cmd`
 * and `Command` are accepted for `Control`, `Alt` and `Meta`.
 *
 * @returns The shortcut, or `null` for an empty or malformed entry.
 */
export function parseHotkey(text: string): Hotkey | null {
  const parts = text.split("+").map((part) => part.trim());
  let key = parts.pop();
  // `Control++` and `+` end in an empty token: the key is the plus sign itself.
  if (key === "" && parts.length > 0) {
    key = "+";
    parts.pop();
  }
  if (!key) return null;

  const hotkey: Hotkey = { key, control: false, alt: false, shift: false, meta: false };
  for (const part of parts) {
    const modifier = MODIFIER_ALIASES[part.toLowerCase()];
    if (!modifier) return null;
    hotkey[modifier] = true;
  }
  return hotkey;
}

/**
 * Whether a keyboard event is the shortcut. The modifiers must match exactly, so `F8` does not
 * fire on Shift+F8. The key matches `event.key` without regard to case, or `event.code`
 * (`KeyT`, and `T` for a letter), so an Alt shortcut still works on a layout where Alt changes
 * the character.
 */
export function matchesHotkey(hotkey: Hotkey, event: HotkeyEvent): boolean {
  if (
    hotkey.control !== event.ctrlKey ||
    hotkey.alt !== event.altKey ||
    hotkey.shift !== event.shiftKey ||
    hotkey.meta !== event.metaKey
  ) {
    return false;
  }
  const wanted = hotkey.key.toLowerCase();
  if (event.key.toLowerCase() === wanted) return true;
  if (event.code.toLowerCase() === wanted) return true;
  return wanted.length === 1 && event.code.toLowerCase() === `key${wanted}`;
}

/**
 * Writes shortcuts for `aria-keyshortcuts`: modifiers in the order Control, Alt, Shift, Meta, then
 * the key, joined by `+`, entries separated by a space. Malformed entries are left out. Returns
 * `undefined` for an empty list, so no attribute is written.
 */
export function formatHotkeys(hotkeys: readonly string[]): string | undefined {
  const entries: string[] = [];
  for (const text of hotkeys) {
    const hotkey = parseHotkey(text);
    if (!hotkey) continue;
    const modifiers = [
      hotkey.control && "Control",
      hotkey.alt && "Alt",
      hotkey.shift && "Shift",
      hotkey.meta && "Meta",
    ].filter((modifier): modifier is string => Boolean(modifier));
    const key = hotkey.key.length === 1 ? hotkey.key.toUpperCase() : hotkey.key;
    entries.push([...modifiers, key].join("+"));
  }
  return entries.length > 0 ? entries.join(" ") : undefined;
}
