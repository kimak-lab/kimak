import { describe, expect, it } from "vitest";
import { assertSpecIntegrity } from "../testing/spec-integrity.js";
import { tableAnatomy } from "./table.anatomy.js";
import {
  tableAttrs,
  tableBodyAttrs,
  tableCaptionAttrs,
  tableCellAttrs,
  tableFooterAttrs,
  tableHeadAttrs,
  tableHeaderAttrs,
  tableRowAttrs,
  tableTableAttrs,
} from "./table.look.js";
import { tableSpec } from "./table.spec.js";

describe("tableSpec", () => {
  it("is consistent with its anatomy", () => {
    assertSpecIntegrity(tableSpec, tableAnatomy);
  });

  it("is look-only, with native table elements and no keys", () => {
    expect(tableSpec.kind).toBe("look");
    expect(tableSpec.keyboard).toEqual([]);
    const tags = Object.fromEntries(
      Object.entries(tableSpec.parts).map(([slot, part]) => [slot, part.tag]),
    );
    expect(tags).toEqual({
      root: "div",
      table: "table",
      header: "thead",
      body: "tbody",
      footer: "tfoot",
      row: "tr",
      head: "th",
      cell: "td",
      caption: "caption",
    });
  });

  it("lets a row be marked selected through data-selected", () => {
    expect(tableSpec.parts.row.dataAttrs).toEqual(["data-selected"]);
    expect(tableSpec.parts.row.props.selected.type).toBe("boolean");
  });
});

describe("table attrs", () => {
  it.each([
    ["root", tableAttrs],
    ["table", tableTableAttrs],
    ["header", tableHeaderAttrs],
    ["body", tableBodyAttrs],
    ["footer", tableFooterAttrs],
    ["head", tableHeadAttrs],
    ["cell", tableCellAttrs],
    ["caption", tableCaptionAttrs],
  ] as const)("writes the %s anatomy", (slot, attrs) => {
    expect(attrs()).toEqual({ "data-scope": "table", "data-slot": slot });
  });

  it("writes data-selected on a row only while selected", () => {
    expect(tableRowAttrs()).toEqual({ "data-scope": "table", "data-slot": "row" });
    expect(tableRowAttrs({ selected: false })).toEqual({
      "data-scope": "table",
      "data-slot": "row",
    });
    expect(tableRowAttrs({ selected: true })).toEqual({
      "data-scope": "table",
      "data-slot": "row",
      "data-selected": "",
    });
  });
});
