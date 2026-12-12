/** The frameworks Kimak ships an adapter for, in the order the docs list them. */
export const FRAMEWORKS = ["react", "vue", "svelte"] as const;

/** One of {@link FRAMEWORKS}. */
export type Framework = (typeof FRAMEWORKS)[number];

export const FRAMEWORK_KEY = "kimak.docs.framework";

export const FRAMEWORK_EVENT = "kimak:framework";

export const DEFAULT_FRAMEWORK: Framework = "react";

export const frameworkLabels: Record<Framework, string> = {
  react: "React",
  vue: "Vue",
  svelte: "Svelte",
};

/** File extension of a demo example, which is also the Shiki language of its source. */
export const frameworkExtensions = {
  react: "tsx",
  vue: "vue",
  svelte: "svelte",
} as const satisfies Record<Framework, string>;

/** The product sugar package of a framework (`@kimak/ui-react`). */
export function uiPackage(framework: Framework): `@kimak/ui-${Framework}` {
  return `@kimak/ui-${framework}`;
}

/** The headless adapter package of a framework (`@kimak/headless-react`). */
export function headlessPackage(framework: Framework): `@kimak/headless-${Framework}` {
  return `@kimak/headless-${framework}`;
}

export function isFramework(value: string | null | undefined): value is Framework {
  switch (value) {
    case "react":
    case "vue":
    case "svelte":
      return true;
    default:
      return false;
  }
}

/** Active framework from `<html data-framework>`, set by the inline boot script. */
export function getFramework(): Framework {
  if (typeof document === "undefined") return DEFAULT_FRAMEWORK;
  const value = document.documentElement.dataset.framework;
  return isFramework(value) ? value : DEFAULT_FRAMEWORK;
}

export function getServerFramework(): Framework {
  return DEFAULT_FRAMEWORK;
}

export function setFramework(framework: Framework): void {
  document.documentElement.dataset.framework = framework;
  try {
    localStorage.setItem(FRAMEWORK_KEY, framework);
  } catch {
    /* private mode */
  }
  window.dispatchEvent(new CustomEvent(FRAMEWORK_EVENT, { detail: framework }));
}

export function subscribeFramework(listener: () => void): () => void {
  window.addEventListener(FRAMEWORK_EVENT, listener);
  return () => window.removeEventListener(FRAMEWORK_EVENT, listener);
}
