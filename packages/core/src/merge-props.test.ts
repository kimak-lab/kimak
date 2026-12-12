import { describe, expect, it } from "vitest";
import { composeRefs, mergeProps } from "./merge-props.js";

describe("mergeProps", () => {
  it("composes event handlers in source order", () => {
    const order: string[] = [];
    const merged = mergeProps(
      { onClick: () => order.push("a") },
      { onClick: () => order.push("b") },
    );
    (merged.onClick as () => void)();
    expect(order).toEqual(["a", "b"]);
  });

  it("concatenates className and merges style", () => {
    const merged = mergeProps(
      { className: "root", style: { color: "red", opacity: 1 } },
      { className: "open", style: { opacity: 0.5 } },
    );
    expect(merged.className).toBe("root open");
    expect(merged.style).toEqual({ color: "red", opacity: 0.5 });
  });

  it("concatenates class for non-React adapters", () => {
    const merged = mergeProps({ class: "root" }, { class: "open" });
    expect(merged.class).toBe("root open");
  });

  it("lets later defined values win", () => {
    const merged = mergeProps({ id: "a", role: "checkbox" }, { id: "b" });
    expect(merged.id).toBe("b");
    expect(merged.role).toBe("checkbox");
  });

  it("forwards enumerable symbol keys (Svelte attachments)", () => {
    const attach = Symbol("attach");
    const merged = mergeProps({ id: "a", [attach]: "keep" } as { id: string; [attach]: string }, {
      id: "b",
    });
    expect(merged.id).toBe("b");
    expect((merged as Record<symbol, unknown>)[attach]).toBe("keep");
  });
});

describe("mergeProps refs", () => {
  it("composes callback refs and object refs", () => {
    const calls: unknown[] = [];
    const objectRef: { current: string | null } = { current: null };
    const merged = mergeProps(
      { ref: (node: string) => calls.push(node) },
      { ref: objectRef },
      { ref: (node: string) => calls.push(`${node}!`) },
    );
    (merged.ref as (node: string) => void)("node");
    expect(calls).toEqual(["node", "node!"]);
    expect(objectRef.current).toBe("node");
  });

  it("keeps a single ref untouched so its identity stays stable", () => {
    const ref = () => undefined;
    expect(mergeProps({ ref }, { id: "a" }).ref).toBe(ref);
    expect(mergeProps({ id: "a" }, { ref }).ref).toBe(ref);
  });
});

describe("composeRefs", () => {
  it("skips empty refs", () => {
    const seen: string[] = [];
    composeRefs<string>(null, (node) => seen.push(node), undefined)("x");
    expect(seen).toEqual(["x"]);
  });
});
