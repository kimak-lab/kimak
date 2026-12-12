import { expectNoAxeViolations } from "@kimak/test-utils";
import { render, screen } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import Attributes from "./__fixtures__/attributes.svelte";
import DataWin from "./__fixtures__/data-win.svelte";
import Invoices from "./__fixtures__/invoices.svelte";
import RowHeaders from "./__fixtures__/row-headers.svelte";
import { tableAttrs, tableRowAttrs } from "./index.js";

describe("Table", () => {
  it("renders a native table inside a scroll container with the table anatomy", () => {
    render(Invoices);
    const table = screen.getByRole("table", { name: "Recent invoices." });
    expect(table).toHaveAttribute("data-scope", "table");
    expect(table).toHaveAttribute("data-slot", "table");
    const root = table.parentElement;
    expect(root?.tagName).toBe("DIV");
    expect(root).toHaveAttribute("data-scope", "table");
    expect(root).toHaveAttribute("data-slot", "root");
    expect(root).not.toHaveAttribute("tabindex");
    expect(root).not.toHaveAttribute("role");
  });

  it("renders every part as its native element with its anatomy", () => {
    const { container } = render(Invoices);
    const parts = Array.from(container.querySelectorAll('[data-scope="table"]')).map(
      (element) => `${element.tagName.toLowerCase()}:${element.getAttribute("data-slot")}`,
    );
    expect(new Set(parts)).toEqual(
      new Set([
        "div:root",
        "table:table",
        "caption:caption",
        "thead:header",
        "tbody:body",
        "tfoot:footer",
        "tr:row",
        "th:head",
        "td:cell",
      ]),
    );
  });

  it("marks a selected row with data-selected", async () => {
    const view = render(Invoices);
    expect(screen.getByTestId("row")).not.toHaveAttribute("data-selected");
    await view.rerender({ selected: true });
    expect(screen.getByTestId("row")).toHaveAttribute("data-selected", "");
    expect(screen.getByTestId("row")).not.toHaveAttribute("aria-selected");
  });

  it("forwards host attributes and class to the table, and rootProps to the container", () => {
    render(Attributes);
    const table = screen.getByRole("table", { name: "Invoices" });
    expect(table).toHaveClass("min-w-96");
    const region = screen.getByRole("region", { name: "Invoices, scrollable" });
    expect(region).toHaveAttribute("tabindex", "0");
    expect(region).toHaveAttribute("data-slot", "root");
    expect(screen.getByTestId("row")).toHaveClass("row");
    expect(screen.getByRole("cell")).toHaveAttribute("id", "first");
  });

  it("lets a consumer data-* attribute win", () => {
    render(DataWin);
    const table = screen.getByRole("table");
    expect(table).toHaveAttribute("data-slot", "custom");
    expect(table.parentElement).toHaveAttribute("data-scope", "custom");
    expect(screen.getByRole("row")).toHaveAttribute("data-selected", "");
  });

  it("renders a part as another element", () => {
    render(RowHeaders);
    const headers = screen.getAllByRole("rowheader");
    expect(headers).toHaveLength(2);
    expect(headers[1]).toHaveAttribute("data-slot", "cell");
  });

  it("has no axe violations", async () => {
    const { container } = render(Invoices, { selected: true });
    await expectNoAxeViolations(container);
  });
});

describe("table helpers", () => {
  it("re-exports the spec look helpers", () => {
    expect(tableAttrs()).toEqual({ "data-scope": "table", "data-slot": "root" });
    expect(tableRowAttrs({ selected: true })).toEqual({
      "data-scope": "table",
      "data-slot": "row",
      "data-selected": "",
    });
  });
});
