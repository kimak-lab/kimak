import { readdirSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { AstroIntegration } from "astro";
import { indexDemos, renderDemoTypes, type DemoIndex } from "../src/lib/demo-files";

/** Lists every file two levels below `src/demos/<component>/`, keyed like `import.meta.glob`. */
function scanDemos(demosDir: string): string[] {
  const paths: string[] = [];
  const list = (dir: string) => {
    try {
      return readdirSync(dir);
    } catch {
      return [];
    }
  };
  for (const component of list(demosDir)) {
    const componentDir = path.join(demosDir, component);
    if (!statSync(componentDir).isDirectory()) continue;
    for (const framework of list(componentDir)) {
      const frameworkDir = path.join(componentDir, framework);
      // Files directly in the component folder are the preview entries, not examples.
      if (!statSync(frameworkDir).isDirectory()) continue;
      for (const file of list(frameworkDir)) {
        paths.push(`/src/demos/${component}/${framework}/${file}`);
      }
    }
  }
  return paths;
}

function report(index: DemoIndex): string {
  return `Demo files break the layout in docs/component-authoring.md section 10:\n- ${index.errors.join("\n- ")}`;
}

/**
 * Types the `example` prop of every `<Pascal>Demo.astro` from the files in `src/demos`, so
 * `astro check` rejects an example that does not exist. The types are written as the
 * `docs:demos` module through `injectTypes` (`.astro/integrations/...`), refreshed in dev when
 * an example file is added or removed. A build fails when a demo folder breaks the layout.
 */
export function demoTypes(): AstroIntegration {
  let demosDir = "";
  let typesFile: URL | undefined;

  return {
    name: "kimak-docs-demo-types",
    hooks: {
      "astro:config:done": ({ config, injectTypes }) => {
        demosDir = fileURLToPath(new URL("src/demos/", config.root));
        typesFile = injectTypes({
          filename: "demos.d.ts",
          content: renderDemoTypes(indexDemos(scanDemos(demosDir))),
        });
      },
      "astro:server:setup": ({ server, logger }) => {
        const refresh = (file: string) => {
          if (!typesFile || !file.startsWith(demosDir)) return;
          const index = indexDemos(scanDemos(demosDir));
          writeFileSync(typesFile, renderDemoTypes(index));
          if (index.errors.length > 0) logger.warn(report(index));
        };
        server.watcher.on("add", refresh);
        server.watcher.on("unlink", refresh);
        const index = indexDemos(scanDemos(demosDir));
        if (index.errors.length > 0) logger.warn(report(index));
      },
      "astro:build:start": () => {
        const index = indexDemos(scanDemos(demosDir));
        if (index.errors.length > 0) throw new Error(report(index));
      },
    },
  };
}
