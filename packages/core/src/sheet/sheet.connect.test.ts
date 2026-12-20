// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { sheetSpec } from "@kimak/spec";
import { expectConnectContract } from "@kimak/test-utils";
import { identityPropTypes } from "../normalize.js";
import { connectSheet, getSheetIds } from "./sheet.connect.js";
import { createSheetMachine } from "./sheet.machine.js";
import type { SheetProps } from "./sheet.types.js";

function api(props: SheetProps = { id: "filters" }) {
  const service = createSheetMachine(props);
  return {
    service,
    current: () => connectSheet(service, identityPropTypes),
  };
}

describe("sheet connect", () => {
  it("emits exact spec data-* and aria on every machine part", () => {
    const { service, current } = api({ id: "filters", defaultOpen: true });
    service.send({ type: "PART_RENDERED", part: "content", rendered: true });
    service.send({ type: "PART_RENDERED", part: "title", rendered: true });
    service.send({ type: "PART_RENDERED", part: "description", rendered: true });
    expectConnectContract(sheetSpec, {
      trigger: current().getTriggerProps(),
      overlay: current().getOverlayProps(),
      content: current().getContentProps(),
      header: current().getHeaderProps(),
      title: current().getTitleProps(),
      description: current().getDescriptionProps(),
      footer: current().getFooterProps(),
      close: current().getCloseProps(),
    });
  });

  it("emits every part under the sheet scope and no data-side", () => {
    const parts = api().current();
    const emitted = [
      parts.getTriggerProps(),
      parts.getOverlayProps(),
      parts.getContentProps(),
      parts.getHeaderProps(),
      parts.getTitleProps(),
      parts.getDescriptionProps(),
      parts.getFooterProps(),
      parts.getCloseProps(),
    ];
    expect(emitted.map((props) => props["data-scope"])).toEqual(Array(8).fill("sheet"));
    // The side is look, written by the sugar.
    expect(emitted.every((props) => !("data-side" in props))).toBe(true);
  });

  it("behaves like the dialog: role, aria-modal, and open state", () => {
    const { service, current } = api({ id: "filters" });
    expect(current().getContentProps().role).toBe("dialog");
    expect(current().getContentProps()["aria-modal"]).toBe(true);
    expect(api({ modal: false }).current().getContentProps()["aria-modal"]).toBeUndefined();
    expect(current().modal).toBe(true);
    expect(api({ modal: false }).current().modal).toBe(false);

    expect(current().open).toBe(false);
    (current().getTriggerProps().onClick as () => void)();
    expect(current().open).toBe(true);
    service.send({ type: "PART_RENDERED", part: "content", rendered: true });
    expect(current().getTriggerProps()["aria-controls"]).toBe("filters:content");
    (current().getCloseProps().onClick as () => void)();
    expect(current().open).toBe(false);
  });

  it("ids every part as <id>:<part>, with no root, and lets ids override", () => {
    expect(getSheetIds({ id: "filters" }).close).toBe("filters:close");
    expect(getSheetIds({}).content).toBe("sheet:content");
    expect(getSheetIds({ id: "filters", ids: { title: "custom" } }).title).toBe("custom");
    expect(
      api({ id: "filters", ids: { content: "panel" } })
        .current()
        .getContentProps().id,
    ).toBe("panel");
  });
});
