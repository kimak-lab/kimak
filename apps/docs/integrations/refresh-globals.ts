import type { AstroIntegration } from "astro";

/**
 * Dev-only workaround for React Fast Refresh instrumenting modules that are not React.
 *
 * In `astro dev`, the React plugin's refresh transform adds `$RefreshSig$` calls to every module
 * with a function that calls a `use*` function. That includes the script of a Vue example that
 * calls a composable such as `useId()`. In the browser the React preamble defines the globals;
 * on the server nothing does, so the page of such an example failed with
 * "$RefreshSig$ is not defined". The no-ops below are what the preamble defines while refresh
 * is inactive. The production build is not affected.
 */
export function refreshGlobals(): AstroIntegration {
  return {
    name: "kimak-docs:refresh-globals",
    hooks: {
      "astro:server:setup": () => {
        const scope = globalThis as Record<string, unknown>;
        scope.$RefreshReg$ ??= () => {};
        scope.$RefreshSig$ ??= () => (type: unknown) => type;
      },
    },
  };
}
