// Preview entry: the one React island that renders any example of this folder. Identical in every
// demo folder; copy it unchanged. The glob is per folder so each component gets its own chunk.
import { createElement, type ComponentType } from "react";

const examples = import.meta.glob<ComponentType>("./react/*.tsx", {
  eager: true,
  import: "default",
});

/** Renders `./react/<example>.tsx`. Hydrated by `src/components/demos/<Pascal>Demo.astro`. */
export default function DemoPreview({ example }: { example: string }) {
  const Example = examples[`./react/${example}.tsx`];
  return Example ? createElement(Example) : null;
}
