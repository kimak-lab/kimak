import { describe, expect, it, vi } from "vitest";
import { createService } from "./machine.js";

interface CounterProps {
  step: number;
}

type CounterEvent = { type: "INC" } | { type: "NOOP" };

function createCounter(props: CounterProps = { step: 1 }) {
  return createService<{ count: number }, CounterProps, CounterEvent>({
    props,
    context: () => ({ count: 0 }),
    on: (context, event, meta) => {
      switch (event.type) {
        case "INC":
          return { count: context.count + meta.props.step };
        case "NOOP":
          return context;
        default: {
          const exhaustive: never = event;
          return exhaustive;
        }
      }
    },
  });
}

describe("createService", () => {
  it("notifies only when the reducer returns a new context", () => {
    const service = createCounter();
    const listener = vi.fn();
    service.subscribe(listener);
    service.send({ type: "NOOP" });
    expect(listener).not.toHaveBeenCalled();
    service.send({ type: "INC" });
    expect(listener).toHaveBeenCalledTimes(1);
    expect(service.getSnapshot().context.count).toBe(1);
  });

  it("stops notifying after unsubscribe", () => {
    const service = createCounter();
    const listener = vi.fn();
    const unsubscribe = service.subscribe(listener);
    unsubscribe();
    service.send({ type: "INC" });
    expect(listener).not.toHaveBeenCalled();
  });
});

describe("service.ref", () => {
  it("returns the same callback for a name across calls", () => {
    const service = createCounter();
    expect(service.ref("content")).toBe(service.ref("content"));
    expect(service.ref("content")).not.toBe(service.ref("trigger"));
  });

  it("stores and clears the node in refs", () => {
    const service = createCounter();
    const node = {} as HTMLElement;
    service.ref("content")(node);
    expect(service.refs.content).toBe(node);
    service.ref("content")(null);
    expect(service.refs.content).toBeNull();
  });

  it("reports when an optional part appears and disappears", async () => {
    const service = createCounter();
    const onRenderedChange = vi.fn();
    const ref = service.ref("title", onRenderedChange);
    const node = {} as HTMLElement;

    ref(node);
    expect(onRenderedChange.mock.calls).toEqual([[true]]);

    ref(null);
    // The disappearance is reported a microtask later, never synchronously.
    expect(onRenderedChange).toHaveBeenCalledTimes(1);
    await Promise.resolve();
    expect(onRenderedChange.mock.calls).toEqual([[true], [false]]);
  });

  it("does not report a detach that is followed by an attach in the same tick", async () => {
    const service = createCounter();
    const onRenderedChange = vi.fn();
    const ref = service.ref("title", onRenderedChange);
    const node = {} as HTMLElement;

    ref(node);
    // What a framework does when the ref it was given changes identity.
    ref(null);
    ref(node);
    await Promise.resolve();

    expect(onRenderedChange.mock.calls).toEqual([[true]]);
    expect(service.refs.title).toBe(node);
  });

  it("forgets a part that left the DOM, so names made from data do not pile up", async () => {
    const service = createCounter();
    const first = service.ref("item:a");
    first({} as HTMLElement);
    first(null);
    // Cleared at once; forgotten a microtask later, when no node came back.
    expect(service.refs["item:a"]).toBeNull();
    await Promise.resolve();
    expect("item:a" in service.refs).toBe(false);
    expect(service.ref("item:a")).not.toBe(first);
  });

  it("keeps a part that is detached and attached again in the same tick", async () => {
    const service = createCounter();
    const ref = service.ref("item:a");
    const node = {} as HTMLElement;
    ref(node);
    ref(null);
    ref(node);
    await Promise.resolve();
    expect(service.refs["item:a"]).toBe(node);
    expect(service.ref("item:a")).toBe(ref);
  });

  it("still stores the node when a forgotten callback is called again", async () => {
    const service = createCounter();
    const onRenderedChange = vi.fn();
    const ref = service.ref("title", onRenderedChange);
    const node = {} as HTMLElement;
    ref(node);
    ref(null);
    await Promise.resolve();
    // A framework that kept the element alive (a cached subtree) attaches the old callback.
    ref(node);
    expect(service.refs.title).toBe(node);
    expect(onRenderedChange.mock.calls).toEqual([[true], [false], [true]]);
  });

  it("keeps the callback given on the first call for a name", () => {
    const service = createCounter();
    const first = vi.fn();
    const second = vi.fn();
    service.ref("title", first);
    service.ref("title", second)({} as HTMLElement);
    expect(first).toHaveBeenCalledWith(true);
    expect(second).not.toHaveBeenCalled();
  });
});

describe("service.setProps and flush", () => {
  it("replaces props without notifying", () => {
    const service = createCounter();
    const listener = vi.fn();
    service.subscribe(listener);
    service.setProps({ step: 5 });
    expect(listener).not.toHaveBeenCalled();
    expect(service.getSnapshot().props.step).toBe(5);
  });

  it("keeps the snapshot when given the same props object", () => {
    const props = { step: 1 };
    const service = createCounter(props);
    const before = service.getSnapshot();
    service.setProps(props);
    expect(service.getSnapshot()).toBe(before);
    const listener = vi.fn();
    service.subscribe(listener);
    service.flush();
    expect(listener).not.toHaveBeenCalled();
  });

  it("notifies on flush once after props changed", () => {
    const service = createCounter();
    const listener = vi.fn();
    service.subscribe(listener);
    service.setProps({ step: 2 });
    service.setProps({ step: 3 });
    service.flush();
    service.flush();
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("does not notify on flush when a send already notified", () => {
    const service = createCounter();
    const listener = vi.fn();
    service.subscribe(listener);
    service.setProps({ step: 2 });
    service.send({ type: "INC" });
    expect(listener).toHaveBeenCalledTimes(1);
    service.flush();
    expect(listener).toHaveBeenCalledTimes(1);
    expect(service.getSnapshot().context.count).toBe(2);
  });

  it("does not notify on flush when only a callback changed identity", () => {
    const service = createService<
      { count: number },
      { step: number; onChange?: () => void },
      CounterEvent
    >({
      props: { step: 1, onChange: () => undefined },
      context: () => ({ count: 0 }),
      on: (context) => context,
    });
    const listener = vi.fn();
    service.subscribe(listener);
    const onChange = () => undefined;
    service.setProps({ step: 1, onChange });
    service.flush();
    expect(listener).not.toHaveBeenCalled();
    // The new callback is in effect even though nobody was notified.
    expect(service.getSnapshot().props.onChange).toBe(onChange);
  });

  it("does not notify on flush when a nested object is shallowly equal", () => {
    const service = createService<
      { count: number },
      { ids?: Record<string, string> },
      CounterEvent
    >({
      props: { ids: { root: "a" } },
      context: () => ({ count: 0 }),
      on: (context) => context,
    });
    const listener = vi.fn();
    service.subscribe(listener);
    service.setProps({ ids: { root: "a" } });
    service.flush();
    expect(listener).not.toHaveBeenCalled();
    service.setProps({ ids: { root: "b" } });
    service.flush();
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("notifies on flush when a prop is added or removed", () => {
    const service = createService<{ count: number }, { step?: number }, CounterEvent>({
      props: {},
      context: () => ({ count: 0 }),
      on: (context) => context,
    });
    const listener = vi.fn();
    service.subscribe(listener);
    service.setProps({ step: 1 });
    service.flush();
    service.setProps({});
    service.flush();
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it("does not notify on flush without a props change", () => {
    const service = createCounter();
    const listener = vi.fn();
    service.subscribe(listener);
    service.flush();
    expect(listener).not.toHaveBeenCalled();
  });
});
