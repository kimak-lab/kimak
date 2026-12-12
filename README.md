# Kimak

Headless UI components for React, Vue, and Svelte.

Each component handles keyboard, focus, and ARIA for you. It renders no class names and no look of its own. You style it through its data attributes (`data-scope`, `data-slot`, `data-state`), with the optional Tailwind CSS v4 plugin or with your own CSS.

The three frameworks get the same components, with the same names and the same behavior: each component is one spec and one state machine, bound to each framework by a thin adapter.

## Install

Pick the package for your framework, and add the Tailwind plugin if you want the default look:

```bash
pnpm add @kimak/ui-react @kimak/tailwind    # React 19
pnpm add @kimak/ui-vue @kimak/tailwind      # Vue 3.5+
pnpm add @kimak/ui-svelte @kimak/tailwind   # Svelte 5.29+
```

```css
@import "tailwindcss";
@import "@kimak/tailwind/theme.css";
@plugin "@kimak/tailwind";
```

## Usage

Every part is a named export. Import from the package root or from a component subpath (`@kimak/ui-react/popover`).

React:

```tsx
import { Button, Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@kimak/ui-react";

export function Example() {
  return (
    <Popover>
      <PopoverTrigger>Settings</PopoverTrigger>
      <PopoverContent>
        <PopoverTitle>Display</PopoverTitle>
        <Button variant="outline">Reset</Button>
      </PopoverContent>
    </Popover>
  );
}
```

Vue:

```vue
<script setup lang="ts">
import { Button, Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@kimak/ui-vue";
</script>

<template>
  <Popover>
    <PopoverTrigger>Settings</PopoverTrigger>
    <PopoverContent>
      <PopoverTitle>Display</PopoverTitle>
      <Button variant="outline">Reset</Button>
    </PopoverContent>
  </Popover>
</template>
```

Svelte:

```svelte
<script lang="ts">
  import { Button, Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@kimak/ui-svelte";
</script>

<Popover>
  <PopoverTrigger>Settings</PopoverTrigger>
  <PopoverContent>
    <PopoverTitle>Display</PopoverTitle>
    <Button variant="outline">Reset</Button>
  </PopoverContent>
</Popover>
```

In React, the named exports also work in Server Components. Look-only components (Spinner, Button Group) render on the server and ship no JavaScript. Interactive components are client components that a Server Component can render. The namespace form (`Popover.Trigger`) still exists, but it is `undefined` inside a Server Component, so prefer the named exports.

## Styling

The public styling API is the anatomy attributes. Treat them as part of the API:

```css
[data-scope="popover"][data-slot="content"][data-state="open"] {
}
```

Look props such as `variant` and `size` on `Button` only write data attributes (`data-variant`, `data-size`). They are not part of the behavior. Attrs helpers return the same attributes for your own elements:

```tsx
<a href="/docs" {...buttonAttrs({ variant: "outline" })}>
  Docs
</a>
```

The Tailwind plugin emits CSS for every component by default. Ship less with `include` or `exclude`:

```css
@plugin "@kimak/tailwind" {
  include: button, popover;
}
```

`theme.css` holds the color and radius tokens. Override the raw tokens (`--primary`, `--radius`) after the import, not the `--color-*` variables.

## Packages

| Directory                  | Package                  | Role                                                           |
| -------------------------- | ------------------------ | -------------------------------------------------------------- |
| `packages/spec`            | `@kimak/spec`            | Contracts: parts, props, events, keyboard, ARIA, look values   |
| `packages/core`            | `@kimak/core`            | State machines, `connect()`, DOM effects, platform utilities   |
| `packages/headless/react`  | `@kimak/headless-react`  | React 19 parts (`ref` as a prop, `render` composition)         |
| `packages/headless/vue`    | `@kimak/headless-vue`    | Vue 3 parts (`as` composition, `v-model`)                      |
| `packages/headless/svelte` | `@kimak/headless-svelte` | Svelte 5 parts (`as` composition, `bind:`)                     |
| `packages/ui/react`        | `@kimak/ui-react`        | React product components: defaults, look props, bundled parts  |
| `packages/ui/vue`          | `@kimak/ui-vue`          | Vue product components: defaults, look props, bundled parts    |
| `packages/ui/svelte`       | `@kimak/ui-svelte`       | Svelte product components: defaults, look props, bundled parts |
| `packages/tailwind`        | `@kimak/tailwind`        | Optional Tailwind CSS v4 plugin and `theme.css` tokens         |
| `apps/docs`                | `@kimak/docs` (private)  | The documentation site                                         |

Folders name the layer first, then the framework. Published names use a hyphen, because `@kimak/headless/react` would be a subpath of a package, not a package.

## Documentation

- The docs site lives in `apps/docs` (`pnpm dev`). Every component page has live demos in all three frameworks and a reference generated from the component's spec.
- [`AGENTS.md`](AGENTS.md) holds the locked product decisions.
- [`docs/component-authoring.md`](docs/component-authoring.md) is the guide to adding or changing a component, including its docs page.
- [`docs/roadmap-v1.md`](docs/roadmap-v1.md) lists the components planned for V1.

## Scripts

```bash
pnpm install
pnpm dev            # docs site
pnpm test           # every package
pnpm typecheck
pnpm lint
pnpm format:check
pnpm sync           # regenerate package exports and barrels after adding a component
pnpm changeset      # record a change for the next release
```

## Publishing

`@kimak/*` packages publish to the public npm registry from GitHub Actions (`.github/workflows/release.yml`) with Changesets and [npm trusted publishing](https://docs.npmjs.com/trusted-publishers/).

1. Record the change: `pnpm changeset`
2. Merge to `main`. The Release workflow opens a Version Packages PR.
3. Merge that PR. CI packs and publishes, then creates GitHub releases.

In the repo: Settings → Actions → General → enable **Allow GitHub Actions to create and approve pull requests**. The `kimak-lab` org currently blocks that for `github-actions[bot]`; an org admin must allow it, or add a repo secret `CHANGESETS_TOKEN` (classic PAT with `repo` scope) so the Version Packages PR still opens.

### First publish

Trusted publishers attach to packages that already exist. After the Version Packages PR lands on `main` (versions become `0.1.0`), bootstrap once with an npm owner login — do not publish `0.0.0`:

```bash
npm login
pnpm release
```

Then on each package at npmjs.com → Package settings → Trusted Publisher:

- Organization or user: `kimak-lab`
- Repository: `kimak`
- Workflow filename: `release.yml`
- Allowed action: `npm publish`

Later releases use OIDC from `release.yml`. No `NPM_TOKEN` secret.
