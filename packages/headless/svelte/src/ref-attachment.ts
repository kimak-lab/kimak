import type { Dict } from "@kimak/core";
import { untrack } from "svelte";
import { createAttachmentKey, type Attachment } from "svelte/attachments";
import type { PartRef } from "./types.js";

interface RefEntry {
  key: symbol;
  attachment: Attachment<HTMLElement>;
}

// One key and one attachment per ref. Svelte re-runs a spread attachment only
// when the value under its symbol changes, so a stable ref (core's
// `service.ref(name)`) keeps its attachment across every re-derive of the props.
const entries = new WeakMap<PartRef, RefEntry>();

function assign(ref: PartRef, node: HTMLElement | null): void {
  if (typeof ref === "function") ref(node);
  else ref.current = node;
}

function getEntry(ref: PartRef): RefEntry {
  let entry = entries.get(ref);
  if (!entry) {
    entry = {
      key: createAttachmentKey(),
      attachment: (node) => {
        // Attachments run inside an effect; a ref that reads state must not
        // make the attachment re-run when that state changes.
        untrack(() => assign(ref, node));
        return () => untrack(() => assign(ref, null));
      },
    };
    entries.set(ref, entry);
  }
  return entry;
}

function isRef(value: unknown): value is PartRef {
  return (
    typeof value === "function" ||
    (typeof value === "object" && value !== null && "current" in value)
  );
}

/**
 * Returns a copy of `props` where the `ref` key is replaced by a Svelte
 * attachment under a symbol key, so spreading the props onto an element
 * passes the node to the ref on mount and `null` on unmount.
 *
 * The same ref always maps to the same key and attachment, so the attachment
 * is not torn down and re-created when the props object is re-derived.
 * Props without a `ref` are returned unchanged.
 *
 * @example
 * ```ts
 * const props = refToAttachment({ id: "x", ref: service.ref("trigger") });
 * // <div {...props}>
 * ```
 */
export function refToAttachment<T extends Dict>(props: T): T {
  if (!("ref" in props)) return props;
  const { ref, ...rest } = props;
  if (!isRef(ref)) return rest as T;
  const { key, attachment } = getEntry(ref);
  return { ...rest, [key]: attachment } as T;
}
