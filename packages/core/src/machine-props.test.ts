import { buttonSpec, popoverSpec } from "@kimak/spec";
import { describe, expect, expectTypeOf, it } from "vitest";
import type { ButtonProps } from "./button/index.js";
import { machinePropKeys, type MachinePropKey } from "./machine-props.js";
import { splitProps } from "./split-props.js";

describe("machinePropKeys", () => {
  it("lists spec props, spec events, and getRootNode", () => {
    expect(machinePropKeys(buttonSpec)).toEqual([
      ...Object.keys(buttonSpec.props),
      ...Object.keys(buttonSpec.events),
      "getRootNode",
    ]);
    expect(machinePropKeys(popoverSpec)).toContain("onOpenChange");
    expect(machinePropKeys(popoverSpec)).toContain("defaultOpen");
  });

  it("leaves look vocabulary out", () => {
    expect(machinePropKeys(buttonSpec)).not.toContain("variant");
    expect(machinePropKeys(buttonSpec)).not.toContain("size");
  });

  it("types the keys from the spec so splitProps accepts them", () => {
    expectTypeOf<MachinePropKey<typeof buttonSpec>>().toEqualTypeOf<
      | "id"
      | "ids"
      | "dir"
      | "disabled"
      | "loading"
      | "focusableWhenDisabled"
      | "type"
      | "name"
      | "value"
      | "form"
      | "onPress"
      | "getRootNode"
    >();

    const props: ButtonProps & { className?: string } = {
      disabled: true,
      onPress: () => {},
      getRootNode: () => document,
      className: "save",
    };
    const [machine, rest] = splitProps(props, machinePropKeys(buttonSpec));
    expect(Object.keys(machine).sort()).toEqual(["disabled", "getRootNode", "onPress"]);
    expect(rest).toEqual({ className: "save" });
  });
});
