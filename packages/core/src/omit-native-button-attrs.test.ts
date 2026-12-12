import { describe, expect, it } from "vitest";
import { omitNativeButtonAttrs } from "./omit-native-button-attrs.js";

describe("omitNativeButtonAttrs", () => {
  it("drops button-only attributes and keeps the rest", () => {
    const props = {
      type: "submit",
      name: "save",
      value: "1",
      form: "profile",
      disabled: true,
      "aria-disabled": true,
      "data-slot": "root",
    };
    expect(omitNativeButtonAttrs(props)).toEqual({ "aria-disabled": true, "data-slot": "root" });
    expect(props.type).toBe("submit");
  });
});
