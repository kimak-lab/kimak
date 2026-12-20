// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { isDialogOpen } from "../dialog/dialog.machine.js";
import { resetDismissStack } from "../platform/dismiss.js";
import { trackSheet } from "./sheet.effects.js";
import { createSheetMachine } from "./sheet.machine.js";

afterEach(() => {
  resetDismissStack();
  document.body.innerHTML = "";
  document.body.removeAttribute("style");
  document.documentElement.removeAttribute("style");
});

describe("trackSheet", () => {
  it("runs the dialog behavior: focus in, Escape closes, scroll lock, and focus back", () => {
    const service = createSheetMachine({ id: "filters" });
    const trigger = document.createElement("button");
    const content = document.createElement("div");
    content.tabIndex = -1;
    const first = document.createElement("button");
    content.append(first);
    document.body.append(trigger, content);
    service.ref("trigger")(trigger);
    service.ref("content")(content);

    trigger.focus();
    service.send({ type: "OPEN" });
    expect(isDialogOpen(service.getSnapshot().context, service.getSnapshot().props)).toBe(true);
    const stop = trackSheet(service);
    expect(document.activeElement).toBe(first);
    expect(document.documentElement.style.overflow).toBe("hidden");

    first.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }),
    );
    expect(isDialogOpen(service.getSnapshot().context, service.getSnapshot().props)).toBe(false);
    stop();
    expect(document.documentElement.style.overflow).toBe("");
    expect(document.activeElement).toBe(trigger);
  });
});
