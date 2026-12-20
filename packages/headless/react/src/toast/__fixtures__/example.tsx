import { screen } from "@testing-library/react";
import { Toaster, type ToasterProps } from "../index.js";

/** A page with a button outside the region and the region of `toaster`. */
export function Example(props: ToasterProps) {
  return (
    <>
      <button type="button">Outside</button>
      <Toaster {...props} />
    </>
  );
}

/** The button outside the region. */
export const outside = () => screen.getByRole("button", { name: "Outside" });

/** The region. */
export const region = (name = "Notifications") => screen.getByRole("region", { name });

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
