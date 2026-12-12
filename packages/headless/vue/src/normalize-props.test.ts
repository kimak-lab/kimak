import { describe, expect, it } from "vitest";
import { normalizeProps } from "./normalize-props.js";

describe("normalizeProps", () => {
  it("remaps htmlFor to for", () => {
    expect(normalizeProps.label({ htmlFor: "input-id", id: "label-id" })).toEqual({
      for: "input-id",
      id: "label-id",
    });
  });

  it("remaps className to class", () => {
    expect(normalizeProps.button({ className: "rounded-full", type: "button" })).toEqual({
      class: "rounded-full",
      type: "button",
    });
  });

  it("writes the initial checked state of a hidden input as checked", () => {
    expect(normalizeProps.input({ type: "checkbox", defaultChecked: true })).toEqual({
      type: "checkbox",
      checked: true,
    });
    expect(normalizeProps.input({ type: "checkbox", defaultChecked: false })).toEqual({
      type: "checkbox",
      checked: false,
    });
  });

  it("remaps React event keys to Vue listeners", () => {
    const onClick = () => {};
    const onKeyDown = () => {};
    expect(normalizeProps.button({ onClick, onKeyDown, type: "button" })).toEqual({
      onClick,
      onKeydown: onKeyDown,
      type: "button",
    });
  });
});
