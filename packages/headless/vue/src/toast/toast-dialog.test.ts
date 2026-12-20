import userEvent from "@testing-library/user-event";
import { createToaster } from "@kimak/core";
import { defineComponent, h } from "vue";
import { afterEach, describe, expect, it } from "vitest";
import {
  DialogContent,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
} from "../dialog/index.js";
import {
  getButton,
  queryByRole,
  renderInto,
  settle,
  unmountAll,
} from "../dropdown-menu/__fixtures__/queries.js";
import { Toaster } from "./index.js";
import { act, button, region, toastElements, toastTitles } from "./__fixtures__/example.js";

/** A modal dialog and a region on one page. */
const Page = defineComponent({
  name: "ToastDialogPage",
  props: { toaster: { type: Object, required: true } },
  setup(props) {
    return () => [
      h("div", null, [
        h(DialogRoot, null, () => [
          h(DialogTrigger, null, () => "Edit profile"),
          h(DialogPortal, null, () => [
            h(DialogOverlay),
            h(DialogContent, null, () => [
              h(DialogTitle, null, () => "Profile"),
              h("input", { "aria-label": "Name" }),
            ]),
          ]),
        ]),
      ]),
      h(Toaster, { toaster: props.toaster as ReturnType<typeof createToaster> }),
    ];
  },
});

const dialog = () => queryByRole("dialog");
const nameInput = () => document.querySelector<HTMLInputElement>('input[aria-label="Name"]');

async function openDialog(user: ReturnType<typeof userEvent.setup>) {
  await user.click(getButton("Edit profile"));
  await settle();
  expect(dialog()).not.toBeNull();
}

afterEach(() => {
  unmountAll();
});

describe("Toast next to a modal Dialog", () => {
  it("keeps the region usable and visible to assistive technology while the dialog is open", async () => {
    const user = userEvent.setup();
    const toaster = createToaster({ duration: Infinity });
    toaster.success("Saved");
    const { container } = await renderInto(Page, { toaster });
    await settle();
    await openDialog(user);

    // The page is inert, so the region staying out of it is the toaster's doing.
    expect(container).toHaveAttribute("inert");
    expect(region()).not.toHaveAttribute("inert");
    expect(region()).not.toHaveAttribute("aria-hidden");
    expect(region().querySelector('[role="status"]')).toHaveTextContent("Saved");
  });

  it("shows a toast created while the dialog is open, usable and not hidden", async () => {
    const user = userEvent.setup();
    const toaster = createToaster({ duration: Infinity });
    await renderInto(Page, { toaster });
    await openDialog(user);
    await act(() => {
      toaster.error("Could not save");
    });
    expect(region().querySelector('[role="alert"]')).toHaveTextContent("Could not save");
    expect(region()).not.toHaveAttribute("inert");
    await user.click(button("Close", region()));
    await settle();
    expect(toastElements()).toHaveLength(0);
  });

  it("does not close the dialog when a toast's close button is pressed", async () => {
    const user = userEvent.setup();
    const toaster = createToaster({ duration: Infinity });
    toaster.info("Heads up");
    await renderInto(Page, { toaster });
    await settle();
    await openDialog(user);

    await user.click(button("Close", region()));
    await settle();
    expect(toastElements()).toHaveLength(0);
    expect(dialog()).not.toBeNull();
  });

  it("does not close the dialog when a press lands on a toast", async () => {
    const user = userEvent.setup();
    const toaster = createToaster({ duration: Infinity });
    toaster.info("Heads up");
    await renderInto(Page, { toaster });
    await settle();
    await openDialog(user);

    await user.click(region().querySelector('[data-slot="title"]') as HTMLElement);
    await settle();
    expect(dialog()).not.toBeNull();
    expect(toastTitles()).toEqual(["Heads up"]);
  });

  it("dismisses a focused toast with Escape and leaves the dialog open", async () => {
    const user = userEvent.setup();
    const toaster = createToaster({ duration: Infinity });
    toaster.info("Heads up");
    await renderInto(Page, { toaster });
    await settle();
    await openDialog(user);

    toastElements()[0]?.focus();
    await settle();
    await user.keyboard("{Escape}");
    await settle();
    expect(toastElements()).toHaveLength(0);
    expect(dialog()).not.toBeNull();
    expect(nameInput()).toBeInTheDocument();
  });

  it("closes the dialog with Escape from the dialog, not from the toast", async () => {
    const user = userEvent.setup();
    const toaster = createToaster({ duration: Infinity });
    toaster.info("Heads up");
    await renderInto(Page, { toaster });
    await settle();
    await openDialog(user);

    await user.keyboard("{Escape}");
    await settle();
    expect(dialog()).toBeNull();
    expect(toastTitles()).toEqual(["Heads up"]);
  });

  it("moves focus to the region with the shortcut while the dialog traps focus, and back", async () => {
    const user = userEvent.setup();
    const toaster = createToaster({ duration: Infinity });
    toaster.info("Heads up");
    await renderInto(Page, { toaster });
    await settle();
    await openDialog(user);
    const inDialog = document.activeElement;
    expect(dialog()).toContainElement(inDialog as HTMLElement);

    await user.keyboard("{F8}");
    expect(region()).toHaveFocus();
    await user.tab();
    expect(button("Close", region())).toHaveFocus();

    await user.keyboard("{F8}");
    expect(inDialog).toHaveFocus();
    expect(dialog()).not.toBeNull();
  });
});
