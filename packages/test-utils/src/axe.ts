import type { AxeResults, RunOptions } from "axe-core";

const AXE_OPTIONS: RunOptions = {
  rules: {
    // jsdom has no layout or rendering, so axe cannot compute foreground and background colors.
    "color-contrast": { enabled: false },
    // Same reason: telling a link from surrounding text needs computed colors.
    "link-in-text-block": { enabled: false },
    // Tests render fragments, not full pages, so content outside landmarks is expected.
    region: { enabled: false },
  },
};

/**
 * Runs `axe-core` on a rendered element and fails with a readable list of violations.
 *
 * Rules that need real rendering (`color-contrast`, `link-in-text-block`) and the page-level
 * `region` rule are disabled. Check overlays while they are open, and pass `document.body` when
 * a part is portalled outside the test container.
 *
 * @example
 * ```ts
 * it("has no axe violations", async () => {
 *   const { container } = render(<Example />);
 *   await expectNoAxeViolations(container);
 * });
 * ```
 */
export async function expectNoAxeViolations(container: Element | Document): Promise<void> {
  // Loaded on demand so importing the test utils does not pull axe into node-only test runs.
  const { default: axe } = await import("axe-core");
  const results = await axe.run(container, AXE_OPTIONS);
  if (results.violations.length > 0) {
    throw new Error(`Expected no axe violations, found:\n\n${formatViolations(results)}`);
  }
}

function formatViolations(results: AxeResults): string {
  return results.violations
    .map((violation) => {
      const nodes = violation.nodes
        .map((node) => `    ${node.target.join(" ")}\n      ${node.html}`)
        .join("\n");
      return `  [${violation.impact ?? "unknown"}] ${violation.id}: ${violation.help}\n    ${violation.helpUrl}\n${nodes}`;
    })
    .join("\n\n");
}
