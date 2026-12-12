import { shallowEqual } from "./shallow-equal.js";

/** The state a service exposes at one point in time: machine context plus current props. */
export interface Snapshot<TContext, TProps> {
  /** State owned by the machine. Replaced, never mutated, when it changes. */
  context: TContext;
  /** The props the service was last given through `setProps` (or at creation). */
  props: TProps;
}

/**
 * A running machine. Adapters bind it to their framework store; `connect()`
 * reads its snapshot and sends it events.
 */
export interface Service<TContext, TProps, TEvent extends { type: string }> {
  /** Runs the reducer and notifies subscribers when the context changed. */
  send: (event: TEvent) => void;
  /**
   * Returns the current snapshot. The object identity only changes when the
   * context or the props change, so it is safe for `useSyncExternalStore`.
   */
  getSnapshot: () => Snapshot<TContext, TProps>;
  /**
   * Registers a listener that runs after every change that should re-render.
   *
   * @returns A function that removes the listener.
   */
  subscribe: (listener: () => void) => () => void;
  /**
   * Replaces the props without notifying subscribers, because adapters call
   * it during render, where notifying is not allowed. Call `flush` once the
   * render is committed. Passing the current props object is a no-op.
   *
   * The new props always take effect (a reducer reads the latest callbacks),
   * but only a change that can alter what parts render is remembered for
   * `flush`: a callback with a new identity, or a nested object or array that
   * is shallowly equal to the previous one (`ids`), is not such a change.
   */
  setProps: (props: TProps) => void;
  /**
   * Notifies subscribers if a renderable prop changed since the last
   * notification. Adapters call it after commit so parts that subscribe on
   * their own see prop-driven changes.
   */
  flush: () => void;
  /**
   * Returns a callback ref that stores its node in `refs[name]`. The callback
   * is created once per name, so frameworks that compare ref identity do not
   * detach and re-attach it on every render.
   *
   * Pass `onRenderedChange` when the machine needs to know whether an optional
   * part is in the DOM, for example to reference a title with
   * `aria-labelledby` only while it exists. It is called with `true` when the
   * part appears and `false` when it disappears. Only the callback given on
   * the first call for a name is kept.
   *
   * A name may be made from data (`item:<value>`). When its node leaves the
   * DOM for good, the name is removed from `refs` and its callback is dropped,
   * so a long-lived list does not keep an entry for every value it ever showed.
   *
   * @example
   * ```ts
   * normalize.element({ ref: service.ref("content") });
   *
   * normalize.element({
   *   ref: service.ref("title", (rendered) =>
   *     service.send({ type: "PART_RENDERED", part: "title", rendered }),
   *   ),
   * });
   * ```
   */
  ref: (
    name: string,
    onRenderedChange?: (rendered: boolean) => void,
  ) => (node: HTMLElement | null) => void;
  /** DOM nodes of the mounted parts, by part name. Read by `track*()` effects. */
  refs: Record<string, HTMLElement | null>;
}

/** Everything `createService` needs to build a machine. */
export interface MachineOptions<TContext, TProps, TEvent extends { type: string }> {
  /** Initial props. */
  props: TProps;
  /** Builds the initial context from the initial props. Called once. */
  context: (props: TProps) => TContext;
  /**
   * The reducer. Returns the same context object when nothing changed so
   * subscribers are not notified.
   */
  on: (
    context: TContext,
    event: TEvent,
    meta: { props: TProps; refs: Record<string, HTMLElement | null> },
  ) => TContext;
}

/**
 * Whether going from `previous` to `next` can change what parts render.
 *
 * Function values are skipped: `connect()` and reducers read callbacks when
 * they run, so a new identity (an inline handler) changes no output. Nested
 * plain objects and arrays are compared one level deep, so an `ids` object
 * written inline does not count as a change on every render.
 */
function hasRenderableChange(previous: unknown, next: unknown): boolean {
  if (typeof previous !== "object" || typeof next !== "object" || !previous || !next) {
    return !Object.is(previous, next);
  }
  const before = previous as Record<string, unknown>;
  const after = next as Record<string, unknown>;
  const keys = new Set([...Object.keys(before), ...Object.keys(after)]);
  for (const key of keys) {
    const left = before[key];
    const right = after[key];
    if (typeof left === "function" && typeof right === "function") continue;
    if (!shallowEqual(left, right)) return true;
  }
  return false;
}

/**
 * Creates a framework-agnostic service around a reducer.
 *
 * @example
 * ```ts
 * const service = createService({
 *   props: {},
 *   context: () => ({ count: 0 }),
 *   on: (context, event) => (event.type === "INC" ? { count: context.count + 1 } : context),
 * });
 * service.send({ type: "INC" });
 * ```
 */
export function createService<TContext, TProps, TEvent extends { type: string }>(
  options: MachineOptions<TContext, TProps, TEvent>,
): Service<TContext, TProps, TEvent> {
  let props = options.props;
  let context = options.context(props);
  let snapshot: Snapshot<TContext, TProps> = { context, props };
  let hasPendingProps = false;
  const refs: Record<string, HTMLElement | null> = {};
  const refCallbacks = new Map<string, (node: HTMLElement | null) => void>();
  const listeners = new Set<() => void>();

  const assignSnapshot = () => {
    snapshot = { context, props };
  };

  const notify = () => {
    hasPendingProps = false;
    for (const listener of listeners) listener();
  };

  return {
    refs,
    getSnapshot: () => snapshot,
    setProps: (next) => {
      if (next === props) return;
      if (hasRenderableChange(props, next)) hasPendingProps = true;
      props = next;
      assignSnapshot();
    },
    flush: () => {
      if (hasPendingProps) notify();
    },
    ref: (name, onRenderedChange) => {
      let callback = refCallbacks.get(name);
      if (!callback) {
        let reported = false;
        const created = (node: HTMLElement | null) => {
          refs[name] = node;
          if (node) {
            if (onRenderedChange && !reported) {
              reported = true;
              onRenderedChange(true);
            }
            return;
          }
          // Frameworks detach and re-attach a ref whenever its identity changes
          // (a ref composed with an inline consumer ref changes on every render).
          // Wait a microtask so that pair is not treated as the part leaving,
          // which would re-render, re-attach, and loop.
          queueMicrotask(() => {
            if (refs[name] !== null) return;
            // The part is gone. Forget it, so names made from data (`item:<value>`)
            // do not pile up over the life of a long list.
            delete refs[name];
            if (refCallbacks.get(name) === created) refCallbacks.delete(name);
            if (reported) {
              reported = false;
              onRenderedChange?.(false);
            }
          });
        };
        callback = created;
        refCallbacks.set(name, callback);
      }
      return callback;
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    send: (event) => {
      const next = options.on(context, event, { props, refs });
      if (next !== context) {
        context = next;
        assignSnapshot();
        notify();
      }
    },
  };
}
