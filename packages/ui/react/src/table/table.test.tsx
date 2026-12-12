import { expectNoAxeViolations } from "@kimak/test-utils";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
  tableAttrs,
  tableRowAttrs,
} from "./index.js";

function Invoices({ selected = false }: { selected?: boolean }) {
  return (
    <Table>
      <TableCaption>Recent invoices.</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Invoice</TableHead>
          <TableHead>Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow selected={selected}>
          <TableCell>INV001</TableCell>
          <TableCell>$250.00</TableCell>
        </TableRow>
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell>Total</TableCell>
          <TableCell>$250.00</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
}

const slotOf = (element: Element | null) => element?.getAttribute("data-slot");

describe("Table", () => {
  it("renders a native table inside a scroll container with the table anatomy", () => {
    render(<Invoices />);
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
    const { container } = render(<Invoices />);
    const parts = Array.from(container.querySelectorAll('[data-scope="table"]')).map(
      (element) => `${element.tagName.toLowerCase()}:${slotOf(element)}`,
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

  it("marks a selected row with data-selected", () => {
    const { rerender } = render(<Invoices />);
    const row = () => screen.getByRole("cell", { name: "INV001" }).parentElement;
    expect(row()).not.toHaveAttribute("data-selected");
    rerender(<Invoices selected />);
    expect(row()).toHaveAttribute("data-selected", "");
    expect(row()).not.toHaveAttribute("aria-selected");
  });

  it("forwards host attributes and class to the table, and rootProps to the container", () => {
    render(
      <Table
        aria-label="Invoices"
        className="min-w-96"
        rootProps={{ tabIndex: 0, role: "region", "aria-label": "Invoices, scrollable" }}
      >
        <TableBody>
          <TableRow className="row" data-testid="row">
            <TableCell id="first">INV001</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );
    const table = screen.getByRole("table", { name: "Invoices" });
    expect(table).toHaveClass("min-w-96");
    const region = screen.getByRole("region", { name: "Invoices, scrollable" });
    expect(region).toHaveAttribute("tabindex", "0");
    expect(region).toHaveAttribute("data-slot", "root");
    expect(screen.getByTestId("row")).toHaveClass("row");
    expect(screen.getByRole("cell")).toHaveAttribute("id", "first");
  });

  it("lets a consumer data-* attribute win", () => {
    render(
      <Table data-slot="custom" rootProps={{ "data-scope": "custom" } as object}>
        <TableBody>
          <TableRow data-selected="">
            <TableCell>INV001</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );
    const table = screen.getByRole("table");
    expect(table).toHaveAttribute("data-slot", "custom");
    expect(table.parentElement).toHaveAttribute("data-scope", "custom");
    expect(screen.getByRole("row")).toHaveAttribute("data-selected", "");
  });

  it("renders a part as another element", () => {
    render(
      <Table>
        <TableBody>
          <TableRow>
            <TableHead scope="row">INV001</TableHead>
            <TableCell render={<th scope="row" />}>Paid</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );
    const headers = screen.getAllByRole("rowheader");
    expect(headers).toHaveLength(2);
    expect(headers[1]).toHaveAttribute("data-slot", "cell");
  });

  it("has no axe violations", async () => {
    const { container } = render(<Invoices selected />);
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
