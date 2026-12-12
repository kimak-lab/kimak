// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  findListItem,
  getListEntryItem,
  getListItemValue,
  getListMove,
  getNextListItem,
  getNextListValue,
  queryListItems,
  scrollListItemIntoView,
  type ListMove,
  type ListOrientation,
} from "./list-navigation.js";

describe("getListMove", () => {
  it.each<[ListOrientation, string, ListMove | null]>([
    ["vertical", "ArrowDown", "next"],
    ["vertical", "ArrowUp", "prev"],
    ["vertical", "ArrowRight", null],
    ["vertical", "ArrowLeft", null],
    ["horizontal", "ArrowRight", "next"],
    ["horizontal", "ArrowLeft", "prev"],
    ["horizontal", "ArrowDown", null],
    ["horizontal", "ArrowUp", null],
    ["both", "ArrowDown", "next"],
    ["both", "ArrowUp", "prev"],
    ["both", "ArrowRight", "next"],
    ["both", "ArrowLeft", "prev"],
  ])("%s orientation maps %s to %s", (orientation, key, move) => {
    expect(getListMove(key, { orientation })).toBe(move);
  });

  it("defaults to vertical orientation", () => {
    expect(getListMove("ArrowDown")).toBe("next");
    expect(getListMove("ArrowUp")).toBe("prev");
    expect(getListMove("ArrowRight")).toBeNull();
    expect(getListMove("ArrowLeft")).toBeNull();
  });

  it.each<[ListOrientation, string, ListMove | null]>([
    ["horizontal", "ArrowRight", "prev"],
    ["horizontal", "ArrowLeft", "next"],
    ["both", "ArrowRight", "prev"],
    ["both", "ArrowLeft", "next"],
    ["both", "ArrowDown", "next"],
    ["both", "ArrowUp", "prev"],
    ["vertical", "ArrowDown", "next"],
    ["vertical", "ArrowLeft", null],
  ])("RTL %s orientation maps %s to %s", (orientation, key, move) => {
    expect(getListMove(key, { orientation, dir: "rtl" })).toBe(move);
  });

  it("maps Home and End by default and ignores them when homeEnd is off", () => {
    expect(getListMove("Home")).toBe("first");
    expect(getListMove("End")).toBe("last");
    expect(getListMove("Home", { homeEnd: false })).toBeNull();
    expect(getListMove("End", { homeEnd: false })).toBeNull();
  });

  it("ignores PageUp and PageDown by default and maps them when pageKeys is on", () => {
    expect(getListMove("PageDown")).toBeNull();
    expect(getListMove("PageUp")).toBeNull();
    expect(getListMove("PageDown", { pageKeys: true })).toBe("pageNext");
    expect(getListMove("PageUp", { pageKeys: true })).toBe("pagePrev");
  });

  it.each(["Enter", " ", "a", "Tab", "Escape"])("returns null for %j", (key) => {
    expect(getListMove(key, { orientation: "both", pageKeys: true })).toBeNull();
  });

  it("reads the key of an event without modifiers", () => {
    expect(getListMove({ key: "ArrowDown" })).toBe("next");
    expect(
      getListMove(
        { key: "ArrowRight", altKey: false, ctrlKey: false, metaKey: false, shiftKey: false },
        { orientation: "horizontal" },
      ),
    ).toBe("next");
  });

  it.each(["altKey", "ctrlKey", "metaKey"] as const)(
    "ignores a key pressed with %s, even with allowShift",
    (modifier) => {
      expect(getListMove({ key: "ArrowDown", [modifier]: true })).toBeNull();
      expect(getListMove({ key: "Home", [modifier]: true }, { allowShift: true })).toBeNull();
    },
  );

  it("ignores a key pressed with Shift unless allowShift is set", () => {
    expect(getListMove({ key: "ArrowDown", shiftKey: true })).toBeNull();
    expect(getListMove({ key: "ArrowDown", shiftKey: true }, { allowShift: true })).toBe("next");
  });
});

describe("getNextListValue", () => {
  const values = ["a", "b", "c", "d"];

  it("moves to the next and previous value", () => {
    expect(getNextListValue(values, "b", "next")).toBe("c");
    expect(getNextListValue(values, "b", "prev")).toBe("a");
  });

  it("moves to the first and last value", () => {
    expect(getNextListValue(values, "b", "first")).toBe("a");
    expect(getNextListValue(values, "b", "last")).toBe("d");
  });

  it("loops past the ends by default", () => {
    expect(getNextListValue(values, "d", "next")).toBe("a");
    expect(getNextListValue(values, "a", "prev")).toBe("d");
  });

  it("stays on the end when loop is off", () => {
    expect(getNextListValue(values, "d", "next", { loop: false })).toBe("d");
    expect(getNextListValue(values, "a", "prev", { loop: false })).toBe("a");
    expect(getNextListValue(values, "b", "next", { loop: false })).toBe("c");
  });

  it.each<[string | null]>([[null], ["missing"]])(
    "with current %j, forward moves go to the first value and backward moves to the last",
    (current) => {
      expect(getNextListValue(values, current, "next")).toBe("a");
      expect(getNextListValue(values, current, "first")).toBe("a");
      expect(getNextListValue(values, current, "pageNext")).toBe("a");
      expect(getNextListValue(values, current, "prev")).toBe("d");
      expect(getNextListValue(values, current, "last")).toBe("d");
      expect(getNextListValue(values, current, "pagePrev")).toBe("d");
      expect(getNextListValue(values, current, "next", { loop: false })).toBe("a");
      expect(getNextListValue(values, current, "prev", { loop: false })).toBe("d");
    },
  );

  describe("page moves", () => {
    const many = Array.from({ length: 25 }, (_, index) => `item-${index}`);

    it("jump by 10 by default", () => {
      expect(getNextListValue(many, "item-3", "pageNext")).toBe("item-13");
      expect(getNextListValue(many, "item-13", "pagePrev")).toBe("item-3");
    });

    it("use pageSize", () => {
      expect(getNextListValue(many, "item-3", "pageNext", { pageSize: 5 })).toBe("item-8");
      expect(getNextListValue(many, "item-8", "pagePrev", { pageSize: 5 })).toBe("item-3");
    });

    it("never loop, even with loop on", () => {
      expect(getNextListValue(many, "item-20", "pageNext", { loop: true })).toBe("item-24");
      expect(getNextListValue(many, "item-24", "pageNext", { loop: true })).toBe("item-24");
      expect(getNextListValue(many, "item-4", "pagePrev", { loop: true })).toBe("item-0");
      expect(getNextListValue(many, "item-0", "pagePrev", { loop: true })).toBe("item-0");
    });

    it("treat a pageSize below 1 as 1", () => {
      expect(getNextListValue(many, "item-3", "pageNext", { pageSize: 0 })).toBe("item-4");
      expect(getNextListValue(many, "item-3", "pagePrev", { pageSize: -5 })).toBe("item-2");
    });
  });

  it("works with a single value", () => {
    expect(getNextListValue(["only"], "only", "next")).toBe("only");
    expect(getNextListValue(["only"], "only", "prev", { loop: false })).toBe("only");
  });

  it.each<ListMove>(["first", "last", "next", "prev", "pageNext", "pagePrev"])(
    "returns null for %s on an empty list",
    (move) => {
      expect(getNextListValue([], "a", move)).toBeNull();
      expect(getNextListValue([], null, move)).toBeNull();
    },
  );
});

describe("getNextListItem", () => {
  const items = ["a", "b", "c", "d"].map((value) => {
    const item = document.createElement("button");
    item.setAttribute("data-value", value);
    return item;
  });
  const [a, b, c, d] = items;

  it("moves to the next, previous, first, and last item", () => {
    expect(getNextListItem(items, b, "next")).toBe(c);
    expect(getNextListItem(items, b, "prev")).toBe(a);
    expect(getNextListItem(items, b, "first")).toBe(a);
    expect(getNextListItem(items, b, "last")).toBe(d);
  });

  it("loops past the ends by default and stays on the end when loop is off", () => {
    expect(getNextListItem(items, d, "next")).toBe(a);
    expect(getNextListItem(items, a, "prev")).toBe(d);
    expect(getNextListItem(items, d, "next", { loop: false })).toBe(d);
    expect(getNextListItem(items, a, "prev", { loop: false })).toBe(a);
  });

  it("pages by pageSize without looping", () => {
    expect(getNextListItem(items, a, "pageNext", { pageSize: 2 })).toBe(c);
    expect(getNextListItem(items, c, "pageNext", { pageSize: 2 })).toBe(d);
    expect(getNextListItem(items, b, "pagePrev", { pageSize: 5 })).toBe(a);
  });

  it.each([null, undefined, document.createElement("button")])(
    "with current %s, outside the items, forward moves go to the first item and backward moves to the last",
    (current) => {
      expect(getNextListItem(items, current, "next")).toBe(a);
      expect(getNextListItem(items, current, "prev")).toBe(d);
    },
  );

  it("returns null on an empty list", () => {
    expect(getNextListItem([], a, "next")).toBeNull();
  });
});

describe("getListEntryItem", () => {
  const items = ["a", "b", "c"].map((value) => {
    const item = document.createElement("button");
    item.setAttribute("data-value", value);
    return item;
  });

  it("returns the first active item", () => {
    const active = new Set(["c", "b"]);
    expect(getListEntryItem(items, (item) => active.has(getListItemValue(item)!))).toBe(items[1]);
  });

  it("returns the first item when none is active or there is no predicate", () => {
    expect(getListEntryItem(items, () => false)).toBe(items[0]);
    expect(getListEntryItem(items)).toBe(items[0]);
  });

  it("returns null on an empty list", () => {
    expect(getListEntryItem([], () => true)).toBeNull();
  });
});

describe("DOM helpers", () => {
  const ITEM = '[data-slot="item"]';

  afterEach(() => {
    document.body.innerHTML = "";
  });

  function mount(html: string): HTMLElement {
    const container = document.createElement("div");
    container.innerHTML = html;
    document.body.append(container);
    return container;
  }

  describe("queryListItems", () => {
    it("returns the enabled matching items in DOM order", () => {
      const container = mount(`
        <div data-slot="item" data-value="one"></div>
        <span data-slot="other" data-value="skip"></span>
        <section><div data-slot="item" data-value="two"></div></section>
        <div data-slot="item" data-value="three"></div>
      `);
      expect(queryListItems(container, ITEM).map(getListItemValue)).toEqual([
        "one",
        "two",
        "three",
      ]);
    });

    it("skips items with data-disabled, aria-disabled, or native disabled", () => {
      const container = mount(`
        <div data-slot="item" data-value="a"></div>
        <div data-slot="item" data-value="b" data-disabled></div>
        <div data-slot="item" data-value="c" aria-disabled="true"></div>
        <button data-slot="item" data-value="d" disabled></button>
        <div data-slot="item" data-value="e" aria-disabled="false"></div>
        <fieldset disabled><button data-slot="item" data-value="f"></button></fieldset>
        <button data-slot="item" data-value="g"></button>
      `);
      expect(queryListItems(container, ITEM).map(getListItemValue)).toEqual(["a", "e", "g"]);
    });

    it("keeps only the items of this list with rootSelector, and still skips disabled ones", () => {
      const container = mount(`
        <div data-slot="root" id="outer">
          <div data-slot="item" data-value="a"></div>
          <div data-slot="item" data-value="b" data-disabled></div>
          <div data-slot="root">
            <div data-slot="item" data-value="nested"></div>
          </div>
          <span><div data-slot="item" data-value="c"></div></span>
        </div>
      `);
      const outer = container.querySelector<HTMLElement>("#outer")!;
      const options = { rootSelector: '[data-slot="root"]' };
      expect(queryListItems(outer, ITEM, options).map(getListItemValue)).toEqual(["a", "c"]);
      expect(queryListItems(outer, ITEM).map(getListItemValue)).toEqual(["a", "nested", "c"]);
      const nested = outer.querySelector<HTMLElement>('[data-slot="root"]')!;
      expect(queryListItems(nested, ITEM, options).map(getListItemValue)).toEqual(["nested"]);
    });

    it("returns an empty array for a null container", () => {
      expect(queryListItems(null, ITEM)).toEqual([]);
      expect(queryListItems(undefined, ITEM)).toEqual([]);
    });
  });

  describe("getListItemValue", () => {
    it("reads data-value or returns null", () => {
      const container = mount(`<div data-value="x"></div><div></div>`);
      const [withValue, withoutValue] = [...container.children];
      expect(getListItemValue(withValue!)).toBe("x");
      expect(getListItemValue(withoutValue!)).toBeNull();
    });
  });

  describe("findListItem", () => {
    it.each([`it's "quoted"`, "a]b[c", "back\\slash", "#id .class", ""])(
      "finds the item whose value is %j",
      (value) => {
        const container = mount(`<div data-slot="item" data-value="decoy"></div>`);
        const item = document.createElement("div");
        item.setAttribute("data-slot", "item");
        item.setAttribute("data-value", value);
        container.append(item);
        expect(findListItem(container, ITEM, value)).toBe(item);
      },
    );

    it("skips the items of a nested list with rootSelector", () => {
      const container = mount(`
        <div data-slot="root" id="outer">
          <div data-slot="root"><div data-slot="item" data-value="a" id="nested"></div></div>
          <div data-slot="item" data-value="a" id="own"></div>
        </div>
      `);
      const outer = container.querySelector("#outer")!;
      expect(findListItem(outer, ITEM, "a")?.id).toBe("nested");
      expect(findListItem(outer, ITEM, "a", { rootSelector: '[data-slot="root"]' })?.id).toBe(
        "own",
      );
    });

    it("finds disabled items too", () => {
      const container = mount(`<div data-slot="item" data-value="a" data-disabled></div>`);
      expect(findListItem(container, ITEM, "a")).toBe(container.firstElementChild);
    });

    it("returns null when nothing matches or the container is null", () => {
      const container = mount(`<div data-slot="item" data-value="a"></div>`);
      expect(findListItem(container, ITEM, "b")).toBeNull();
      expect(findListItem(container, '[data-slot="other"]', "a")).toBeNull();
      expect(findListItem(null, ITEM, "a")).toBeNull();
    });
  });

  describe("scrollListItemIntoView", () => {
    it("does nothing where scrollIntoView does not exist", () => {
      const container = mount(`<div data-slot="item"></div>`);
      const item = container.firstElementChild!;
      expect(typeof item.scrollIntoView).not.toBe("function");
      expect(() => scrollListItemIntoView(item)).not.toThrow();
      expect(() => scrollListItemIntoView(null)).not.toThrow();
    });

    it("scrolls with nearest alignment and no smooth behavior", () => {
      const container = mount(`<div data-slot="item"></div>`);
      const item = container.firstElementChild!;
      const scrollIntoView = vi.fn();
      item.scrollIntoView = scrollIntoView;
      scrollListItemIntoView(item);
      expect(scrollIntoView).toHaveBeenCalledTimes(1);
      expect(scrollIntoView).toHaveBeenCalledWith({
        block: "nearest",
        inline: "nearest",
        behavior: "instant",
      });
    });
  });
});
