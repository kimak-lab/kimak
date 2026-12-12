// Pure helpers over the demo file layout. They run in two places: the `demo-types` integration
// (node, at config time) and `lib/demos.ts` (Vite, at render time), so they take plain paths and
// import nothing framework-specific.

import { FRAMEWORKS, frameworkExtensions, isFramework, type Framework } from "./framework";
import { ICON_LIBRARIES, isIconLibrary, type IconLibrary } from "./icon-libraries";

/**
 * One example file: `/src/demos/<component>/<framework>/<component>-<example>[.<library>].<ext>`.
 *
 * The `<component>-` prefix keeps file names multi-word (Vue requires it) and self-describing.
 * An optional `.<library>` suffix marks one icon-library variant of the example.
 */
export interface DemoFile {
  /** The demo folder, equal to the component's kebab-case name. */
  component: string;
  framework: Framework;
  /** The example name used in MDX (`variants`). */
  example: string;
  /** The file name without extension (`button-variants`): what the preview entry renders. */
  file: string;
  /** Set when the file is one icon-library variant of the example. */
  iconLibrary?: IconLibrary;
  /** The path from the docs root, as `import.meta.glob` keys it. */
  path: string;
}

/** One example of a component: its files per framework. */
export interface DemoExample {
  name: string;
  /** Files per framework. Icon-library examples have one per library, in picker order. */
  files: Record<Framework, DemoFile[]>;
  /** The example ships one file per icon library and follows the icon library picker. */
  byIconLibrary: boolean;
}

/** The demo folders, their examples, and every layout problem found. */
export interface DemoIndex {
  components: Map<string, Map<string, DemoExample>>;
  errors: string[];
}

const PATH_RE = /^\/src\/demos\/([^/]+)\/([^/]+)\/([^/]+)\.([a-z]+)$/;

/** Parses one example path, or returns why it does not follow the layout. */
export function parseDemoPath(path: string): DemoFile | string {
  const match = PATH_RE.exec(path);
  if (!match) return `${path}: expected /src/demos/<component>/<framework>/<file>.<ext>.`;
  const [, component = "", framework = "", file = "", extension = ""] = match;

  if (!isFramework(framework)) {
    return `${path}: "${framework}" is not a framework folder. Use ${FRAMEWORKS.join(", ")}.`;
  }
  if (extension !== frameworkExtensions[framework]) {
    return `${path}: ${framework} examples end in .${frameworkExtensions[framework]}.`;
  }
  const prefix = `${component}-`;
  if (!file.startsWith(prefix) || file.length === prefix.length) {
    return `${path}: example files are named ${prefix}<example>.${extension}.`;
  }

  const [base = "", variant, ...rest] = file.split(".");
  if (rest.length > 0) return `${path}: use at most one "." (for the icon library).`;
  if (variant !== undefined && !isIconLibrary(variant)) {
    return `${path}: ".${variant}" is not an icon library. Use ${ICON_LIBRARIES.join(", ")}.`;
  }
  return {
    component,
    framework,
    example: base.slice(prefix.length),
    file,
    iconLibrary: variant,
    path,
  };
}

function emptyFiles(): Record<Framework, DemoFile[]> {
  return { react: [], vue: [], svelte: [] };
}

/**
 * Indexes example paths and checks the rules every docs author relies on: each example exists in
 * all three frameworks, and an icon-library example has exactly one file per library.
 */
export function indexDemos(paths: readonly string[]): DemoIndex {
  const components = new Map<string, Map<string, DemoExample>>();
  const errors: string[] = [];

  for (const path of [...paths].sort()) {
    const file = parseDemoPath(path);
    if (typeof file === "string") {
      errors.push(file);
      continue;
    }
    const examples = components.get(file.component) ?? new Map<string, DemoExample>();
    components.set(file.component, examples);
    const example = examples.get(file.example) ?? {
      name: file.example,
      files: emptyFiles(),
      byIconLibrary: false,
    };
    examples.set(file.example, example);
    example.files[file.framework].push(file);
    if (file.iconLibrary) example.byIconLibrary = true;
  }

  for (const [component, examples] of components) {
    for (const example of examples.values()) {
      const where = `src/demos/${component}: example "${example.name}"`;
      for (const framework of FRAMEWORKS) {
        const files = example.files[framework];
        if (files.length === 0) {
          errors.push(
            `${where} has no ${framework} file (${framework}/${component}-${example.name}.${frameworkExtensions[framework]}).`,
          );
          continue;
        }
        if (!example.byIconLibrary) continue;
        const missing = ICON_LIBRARIES.filter(
          (library) => !files.some((file) => file.iconLibrary === library),
        );
        if (files.some((file) => !file.iconLibrary)) {
          errors.push(`${where} mixes a plain ${framework} file with icon-library variants.`);
        }
        if (missing.length > 0) {
          errors.push(`${where} is missing the ${framework} variants for ${missing.join(", ")}.`);
        }
      }
      // Picker order, so the default library comes first in the markup.
      for (const framework of FRAMEWORKS) {
        example.files[framework].sort(
          (a, b) =>
            ICON_LIBRARIES.indexOf(a.iconLibrary ?? ICON_LIBRARIES[0]) -
            ICON_LIBRARIES.indexOf(b.iconLibrary ?? ICON_LIBRARIES[0]),
        );
      }
    }
  }

  return { components, errors };
}

/** The `docs:demos` module declaration that types the `example` prop of every demo. */
export function renderDemoTypes(index: DemoIndex): string {
  const entries = [...index.components]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([component, examples]) => {
      const names = [...examples.keys()].sort().map((name) => JSON.stringify(name));
      return `    ${JSON.stringify(component)}: ${names.join(" | ") || "never"};`;
    });
  return [
    "// Generated by apps/docs/integrations/demo-types.ts from src/demos. Do not edit.",
    'declare module "docs:demos" {',
    "  /** The example names of every demo folder in src/demos, keyed by folder. */",
    "  export interface DemoExamples {",
    ...entries,
    "  }",
    "}",
    "",
  ].join("\n");
}
