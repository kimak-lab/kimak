import type { DemoExamples } from "docs:demos";
import { indexDemos, type DemoExample } from "./demo-files";
import { FRAMEWORKS, type Framework } from "./framework";

/** A demo folder in src/demos. Generated from the folders that exist. */
export type DemoComponent = keyof DemoExamples;

/** The examples of one demo folder. Generated from the files that exist. */
export type DemoExampleName<C extends DemoComponent> = DemoExamples[C];

/** Props of a `<Pascal>Demo.astro` component. */
export interface DemoProps<C extends DemoComponent> {
  /** The example to show: `src/demos/<component>/<framework>/<component>-<example>.<ext>`. */
  example: DemoExampleName<C>;
  /**
   * The tab shown first. Use `"code"` in a page's Usage section.
   *
   * @default "preview"
   */
  view?: "preview" | "code";
}

/** One example file with its source text, ready to render. */
export interface ResolvedDemoFile {
  file: string;
  framework: Framework;
  iconLibrary?: DemoExample["files"][Framework][number]["iconLibrary"];
  source: string;
}

/** An example with its sources, per framework. */
export interface ResolvedDemo {
  byIconLibrary: boolean;
  files: Record<Framework, ResolvedDemoFile[]>;
  /** Frameworks without a file. Only reachable in dev; the build fails instead. */
  missing: Framework[];
}

// Server-only: Demo.astro reads the raw text at build time and ships it as highlighted HTML.
const sources = import.meta.glob<string>("/src/demos/*/*/*.{tsx,vue,svelte}", {
  query: "?raw",
  import: "default",
  eager: true,
});

const index = indexDemos(Object.keys(sources));

/**
 * Resolves `example` of `component` to its files and sources.
 *
 * @throws When the folder or the example does not exist, listing what does. In a build, also
 *   when the demo folder breaks a layout rule (an example missing in one framework, an
 *   incomplete set of icon-library variants), so a page can never ship a half demo.
 */
export function getDemo(component: string, example: string): ResolvedDemo {
  const examples = index.components.get(component);
  if (!examples) {
    const known = [...index.components.keys()].join(", ");
    throw new Error(`[docs] No demo folder src/demos/${component}. Known: ${known}.`);
  }
  const entry = examples.get(example);
  if (!entry) {
    const known = [...examples.keys()].join(", ");
    throw new Error(`[docs] No example "${example}" in src/demos/${component}. Known: ${known}.`);
  }
  const problems = index.errors.filter(
    (error) =>
      error.includes(`src/demos/${component}/`) || error.includes(`src/demos/${component}:`),
  );
  if (import.meta.env.PROD && problems.length > 0) {
    throw new Error(`[docs] src/demos/${component} is incomplete:\n- ${problems.join("\n- ")}`);
  }

  const files = {} as Record<Framework, ResolvedDemoFile[]>;
  for (const framework of FRAMEWORKS) {
    files[framework] = entry.files[framework].map((file) => ({
      file: file.file,
      framework,
      iconLibrary: file.iconLibrary,
      source: (sources[file.path] ?? "").trimEnd(),
    }));
  }
  return {
    byIconLibrary: entry.byIconLibrary,
    files,
    missing: FRAMEWORKS.filter((framework) => files[framework].length === 0),
  };
}
