import type { Toaster as ToasterStore } from "@kimak/core";
import { defineComponent, h, nextTick, type PropType } from "vue";
import {
  accessibleName,
  getByRole,
  renderTree,
  settle,
} from "../../dropdown-menu/__fixtures__/queries.js";
import type { Rendered } from "../../dropdown-menu/__fixtures__/queries.js";
import { Toaster, type ToastRenderer } from "../index.js";

/** A page with a button outside the region and the region of `toaster`. Slots go to the region. */
export const Example = defineComponent({
  name: "ToastExample",
  inheritAttrs: false,
  props: { toaster: { type: Object as PropType<ToasterStore>, required: true } },
  setup(props, { attrs, slots }) {
    return () => [
      h("button", { type: "button" }, "Outside"),
      h(Toaster, { ...attrs, toaster: props.toaster }, slots),
    ];
  },
});

/** Mounts {@link Example}, with `renderToast` as the scoped slot of the region when given. */
export function renderExample(
  toaster: ToasterStore,
  props: Record<string, unknown> = {},
  renderToast?: ToastRenderer,
): Promise<Rendered> {
  return renderTree(() =>
    h(Example, { toaster, ...props }, renderToast ? { default: renderToast } : undefined),
  );
}

/**
 * Runs a change and lets Vue render what it caused. The Vue counterpart of React's `act`.
 * Pass a function that returns a promise to wait for it first.
 */
export async function act(change: () => unknown): Promise<void> {
  await change();
  await settle();
}

/** Lets the rendering that follows a microtask run, such as the decision of a focus move. */
export async function flush(): Promise<void> {
  await Promise.resolve();
  await nextTick();
}

/** Polls until `check` stops throwing, on the real clock. For what waits on an animation frame. */
export async function waitFor(check: () => void, timeout = 2000): Promise<void> {
  const start = Date.now();
  for (;;) {
    try {
      check();
      return;
    } catch (error) {
      if (Date.now() - start > timeout) throw error;
      await new Promise((resolve) => setTimeout(resolve, 10));
    }
  }
}

/** The native button with this accessible name inside `scope`, or `null`. */
export function queryButton(name: string, scope: ParentNode = document): HTMLElement | null {
  const matches = Array.from(scope.querySelectorAll<HTMLElement>("button")).filter(
    (element) => accessibleName(element) === name,
  );
  if (matches.length > 1) throw new Error(`Several buttons are named ${name}`);
  return matches[0] ?? null;
}

/** The native button with this accessible name inside `scope`. Throws when there is none. */
export function button(name: string, scope: ParentNode = document): HTMLElement {
  const match = queryButton(name, scope);
  if (!match) throw new Error(`No button named ${name}`);
  return match;
}

/** The button outside the region. */
export const outside = () => button("Outside");

/** The region. */
export const region = (name = "Notifications") => getByRole("region", { name });

/** The toast elements of the region, in DOM order. */
export const toastElements = () => [
  ...region().querySelectorAll<HTMLElement>('[data-scope="toast"][data-slot="root"]'),
];

/** The text of the title of every toast, in DOM order. */
export const toastTitles = () =>
  toastElements().map(
    (element) => element.querySelector('[data-slot="title"]')?.textContent ?? null,
  );

/** One toast element by the text of its title. */
export const toastByTitle = (title: string) => {
  const found = toastElements().find(
    (element) => element.querySelector('[data-slot="title"]')?.textContent === title,
  );
  if (!found) throw new Error(`no toast titled "${title}"`);
  return found;
};
