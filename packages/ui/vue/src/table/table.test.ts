import { expectNoAxeViolations } from "@kimak/test-utils";
import { mount } from "@vue/test-utils";
import { defineComponent, h, nextTick, ref } from "vue";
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

function mountRender(render: () => ReturnType<typeof h>) {
  return mount(defineComponent({ setup: () => render }), { attachTo: document.body });
}

const invoices = (selected = false, tableAttrs: Record<string, unknown> = {}) =>
  h(Table, tableAttrs, () => [
    h(TableCaption, null, () => "Recent invoices."),
    h(TableHeader, null, () =>
      h(TableRow, null, () => [
        h(TableHead, null, () => "Invoice"),
        h(TableHead, null, () => "Amount"),
      ]),
    ),
    h(TableBody, null, () =>
      h(TableRow, { selected, "data-testid": "row" }, () => [
        h(TableCell, null, () => "INV001"),
        h(TableCell, null, () => "$250.00"),
      ]),
    ),
    h(TableFooter, null, () =>
      h(TableRow, null, () => [
        h(TableCell, null, () => "Total"),
        h(TableCell, null, () => "$250.00"),
      ]),
    ),
  ]);

const table = () => document.querySelector("table") as HTMLTableElement;

describe("Table", () => {
  it("renders a native table inside a scroll container with the table anatomy", () => {
    const wrapper = mountRender(() => invoices());
    expect(table()).toHaveAccessibleName("Recent invoices.");
    expect(table()).toHaveAttribute("data-scope", "table");
    expect(table()).toHaveAttribute("data-slot", "table");
    const root = table().parentElement;
    expect(root?.tagName).toBe("DIV");
    expect(root).toHaveAttribute("data-scope", "table");
    expect(root).toHaveAttribute("data-slot", "root");
    expect(root).not.toHaveAttribute("tabindex");
    expect(root).not.toHaveAttribute("role");
    wrapper.unmount();
  });

  it("renders every part as its native element with its anatomy", () => {
    const wrapper = mountRender(() => invoices());
    const parts = Array.from(document.querySelectorAll('[data-scope="table"]')).map(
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
    wrapper.unmount();
  });

  it("marks a selected row with data-selected", async () => {
    const selected = ref(false);
    const wrapper = mountRender(() => invoices(selected.value));
    const row = () => document.querySelector('[data-testid="row"]');
    expect(row()).not.toHaveAttribute("data-selected");
    selected.value = true;
    await nextTick();
    expect(row()).toHaveAttribute("data-selected", "");
    expect(row()).not.toHaveAttribute("aria-selected");
    wrapper.unmount();
  });

  it("forwards host attributes and class to the table, and rootProps to the container", () => {
    const wrapper = mountRender(() =>
      h(
        Table,
        {
          "aria-label": "Invoices",
          class: "min-w-96",
          rootProps: { tabindex: 0, role: "region", "aria-label": "Invoices, scrollable" },
        },
        () =>
          h(TableBody, null, () =>
            h(TableRow, { class: "row" }, () => h(TableCell, { id: "first" }, () => "INV001")),
          ),
      ),
    );
    expect(table()).toHaveAccessibleName("Invoices");
    expect(table()).toHaveClass("min-w-96");
    const region = table().parentElement;
    expect(region).toHaveAttribute("role", "region");
    expect(region).toHaveAttribute("tabindex", "0");
    expect(region).toHaveAccessibleName("Invoices, scrollable");
    expect(document.querySelector("tr")).toHaveClass("row");
    expect(document.querySelector("td")).toHaveAttribute("id", "first");
    wrapper.unmount();
  });

  it("lets a consumer data-* attribute win", () => {
    const wrapper = mountRender(() =>
      h(Table, { "data-slot": "custom", rootProps: { "data-scope": "custom" } }, () =>
        h(TableBody, null, () =>
          h(TableRow, { "data-selected": "" }, () => h(TableCell, null, () => "INV001")),
        ),
      ),
    );
    expect(table()).toHaveAttribute("data-slot", "custom");
    expect(table().parentElement).toHaveAttribute("data-scope", "custom");
    expect(document.querySelector("tr")).toHaveAttribute("data-selected", "");
    wrapper.unmount();
  });

  it("renders a part as another element", () => {
    const wrapper = mountRender(() =>
      h(Table, null, () =>
        h(TableBody, null, () =>
          h(TableRow, null, () => [
            h(TableHead, { scope: "row" }, () => "INV001"),
            h(TableCell, { as: "th", scope: "row" }, () => "Paid"),
          ]),
        ),
      ),
    );
    const headers = document.querySelectorAll("th");
    expect(headers).toHaveLength(2);
    expect(headers[1]).toHaveAttribute("data-slot", "cell");
    expect(headers[1]).toHaveAttribute("scope", "row");
    wrapper.unmount();
  });

  it("has no axe violations", async () => {
    const wrapper = mountRender(() => invoices(true));
    await expectNoAxeViolations(wrapper.element.parentElement as HTMLElement);
    wrapper.unmount();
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
