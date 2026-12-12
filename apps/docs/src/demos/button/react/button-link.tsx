import { buttonAttrs } from "@kimak/ui-react";

export default function ButtonLink() {
  return (
    <a href="/docs/getting-started" {...buttonAttrs({ variant: "outline" })}>
      Get started
    </a>
  );
}
