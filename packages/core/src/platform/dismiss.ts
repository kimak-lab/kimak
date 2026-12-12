/** Why a dismissable layer asked to close. */
export type DismissReason = "escape" | "pointer-outside" | "focus-outside";

/** Options for {@link trackDismissableLayer}. */
export interface DismissableLayerOptions {
  /**
   * Elements that belong to the layer (content, trigger, …). An interaction
   * inside any of them is not outside the layer. Read on every event, so it
   * may return nodes that mount after the layer is registered.
   */
  getElements: () => Array<Element | null | undefined>;
  /** Called when the layer should close. The layer stays registered until its cleanup runs. */
  onDismiss: (reason: DismissReason, event: Event) => void;
  /**
   * Whether Escape dismisses the layer while it is the top layer. A function
   * is read on every key press.
   *
   * @default true
   */
  closeOnEscape?: boolean | (() => boolean);
  /**
   * Whether a pointer down or focus move outside the layer dismisses it. A
   * function is read on every event.
   *
   * @default true
   */
  closeOnInteractOutside?: boolean | (() => boolean);
  /**
   * A modal layer shields the layers below it from outside interactions:
   * they never see pointer or focus events, even when the modal layer itself
   * is dismissed by them.
   *
   * @default false
   */
  modal?: boolean;
}

/** One registration. A wrapper, so registering the same options twice yields two layers. */
interface Layer {
  options: DismissableLayerOptions;
}

interface DocumentLayers {
  layers: Layer[];
  removeListeners: () => void;
}

const documents = new Map<Document, DocumentLayers>();

function readFlag(value: boolean | (() => boolean) | undefined, fallback: boolean): boolean {
  if (typeof value === "function") return value();
  return value ?? fallback;
}

function isInsideLayer(layer: Layer, event: Event): boolean {
  const elements = layer.options.getElements().filter((node): node is Element => Boolean(node));
  if (elements.length === 0) return false;

  // The composed path still holds the real target when it sits in a shadow
  // root (where `event.target` is retargeted to the host) or when it was
  // removed from the DOM before the event reached the document.
  const path = typeof event.composedPath === "function" ? event.composedPath() : [];
  if (path.length > 0) return elements.some((node) => path.includes(node));

  const target = event.target as Node | null;
  if (!target || typeof target.nodeType !== "number") return false;
  return elements.some((node) => node.contains(target));
}

function handleEscape(entry: DocumentLayers, event: KeyboardEvent): void {
  if (event.key !== "Escape" || event.defaultPrevented) return;
  // Escape confirms an IME composition; it must not close the layer as well.
  if (event.isComposing || event.keyCode === 229) return;

  const top = entry.layers[entry.layers.length - 1];
  if (!top || !readFlag(top.options.closeOnEscape, true)) return;
  event.preventDefault();
  top.options.onDismiss("escape", event);
}

function handleOutside(
  entry: DocumentLayers,
  event: Event,
  reason: "pointer-outside" | "focus-outside",
): void {
  // `onDismiss` may unregister layers (closing a parent unmounts its children).
  const layers = [...entry.layers].reverse();
  for (const layer of layers) {
    if (!entry.layers.includes(layer)) continue;
    if (isInsideLayer(layer, event)) return;
    if (!readFlag(layer.options.closeOnInteractOutside, true)) return;
    layer.options.onDismiss(reason, event);
    if (layer.options.modal) return;
  }
}

function addListeners(doc: Document, entry: DocumentLayers): () => void {
  const onKeyDown = (event: KeyboardEvent) => {
    handleEscape(entry, event);
  };
  const onPointerDown = (event: PointerEvent) => {
    handleOutside(entry, event, "pointer-outside");
  };
  const onFocusIn = (event: FocusEvent) => {
    handleOutside(entry, event, "focus-outside");
  };

  doc.addEventListener("keydown", onKeyDown);
  // Capture, so a consumer that stops propagation cannot keep a layer open.
  doc.addEventListener("pointerdown", onPointerDown, true);
  doc.addEventListener("focusin", onFocusIn);

  return () => {
    doc.removeEventListener("keydown", onKeyDown);
    doc.removeEventListener("pointerdown", onPointerDown, true);
    doc.removeEventListener("focusin", onFocusIn);
  };
}

/**
 * Registers a layer that closes on Escape and on interactions outside it.
 *
 * Layers of one document form a stack in registration order. Escape reaches
 * only the top layer. A pointer down or focus move outside walks the stack
 * from the top and dismisses layers until it reaches one the event is inside,
 * one that refuses outside dismissal, or a `modal` layer. One click outside
 * two nested popovers therefore closes both, and a click inside the outer one
 * closes only the inner one.
 *
 * All layers of a document share one set of document listeners, which exists
 * only while the document has at least one layer.
 *
 * @returns A cleanup function that unregisters the layer. Safe to call twice.
 *
 * @example
 * ```ts
 * const stop = trackDismissableLayer(doc, {
 *   getElements: () => [service.refs.content, service.refs.trigger],
 *   onDismiss: () => service.send({ type: "CLOSE" }),
 * });
 * ```
 */
export function trackDismissableLayer(doc: Document, options: DismissableLayerOptions): () => void {
  let entry = documents.get(doc);
  if (!entry) {
    const created: DocumentLayers = { layers: [], removeListeners: () => {} };
    created.removeListeners = addListeners(doc, created);
    documents.set(doc, created);
    entry = created;
  }

  const layer: Layer = { options };
  entry.layers.push(layer);
  const owner = entry;

  return () => {
    const index = owner.layers.indexOf(layer);
    if (index === -1) return;
    owner.layers.splice(index, 1);
    if (owner.layers.length === 0 && documents.get(doc) === owner) {
      owner.removeListeners();
      documents.delete(doc);
    }
  };
}

/**
 * Removes every registered layer and the shared document listeners. For test
 * setup files: call it after each test so a layer left open by one test does
 * not swallow events in the next.
 */
export function resetDismissStack(): void {
  for (const entry of documents.values()) {
    entry.layers.length = 0;
    entry.removeListeners();
  }
  documents.clear();
}
