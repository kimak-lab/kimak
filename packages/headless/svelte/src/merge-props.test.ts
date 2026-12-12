import { describe, expect, it } from "vitest";
import { mergeProps } from "./merge-props.js";

type TestAttachment = (node: HTMLElement) => void | (() => void);

function attachments(props: object): TestAttachment[] {
  return Object.getOwnPropertySymbols(props).map(
    (key) => (props as Record<symbol, TestAttachment>)[key] as TestAttachment,
  );
}

describe("mergeProps", () => {
  it("joins string styles so consumer styles extend part styles", () => {
    expect(mergeProps({ style: "position: fixed; top: 0;" }, { style: "width: 18rem" }).style).toBe(
      "position: fixed; top: 0; width: 18rem",
    );
  });

  it("keeps a single style untouched", () => {
    expect(mergeProps({ style: "position: fixed" }, { id: "x" }).style).toBe("position: fixed");
  });

  it("turns each ref into its own attachment that sets and clears the node", () => {
    const calls: Array<[string, HTMLElement | null]> = [];
    const merged = mergeProps(
      { ref: (node: HTMLElement | null) => calls.push(["part", node]) },
      { ref: (node: HTMLElement | null) => calls.push(["user", node]) },
    );
    expect(merged).not.toHaveProperty("ref");
    const node = document.createElement("div");
    const cleanups = attachments(merged).map((attach) => attach(node));
    for (const cleanup of cleanups) if (typeof cleanup === "function") cleanup();
    expect(calls).toEqual([
      ["part", node],
      ["user", node],
      ["part", null],
      ["user", null],
    ]);
  });

  it("maps the same ref to the same attachment key and function on every merge", () => {
    const ref = () => {};
    const first = mergeProps({ ref }, { id: "a" });
    const second = mergeProps({ ref }, { id: "b" });
    const [key] = Object.getOwnPropertySymbols(first);
    expect(Object.getOwnPropertySymbols(second)).toEqual([key]);
    expect((second as Record<symbol, unknown>)[key!]).toBe(
      (first as Record<symbol, unknown>)[key!],
    );
  });

  it("sets current on an object ref", () => {
    const ref: { current: HTMLElement | null } = { current: null };
    const node = document.createElement("div");
    const [attach] = attachments(mergeProps({ ref }));
    const cleanup = attach!(node);
    expect(ref.current).toBe(node);
    if (typeof cleanup === "function") cleanup();
    expect(ref.current).toBeNull();
  });
});
