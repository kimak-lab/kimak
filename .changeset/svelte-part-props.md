---
"@kimak/headless-svelte": patch
"@kimak/ui-svelte": patch
---

Type the Svelte parts that render a `<button>` for the element they render.

- `@kimak/headless-svelte`: new `ButtonPartProps` and `LinkAttributes` in `types.ts`: the native button attributes except `type`, plus `href`, `target`, `rel`, and `download` for `as="a"`. `DialogTrigger`, `DialogClose`, `AlertDialogTrigger`, `AlertDialogAction`, `AlertDialogCancel`, `SheetTrigger`, `SheetClose`, `PopoverTrigger`, and `PopoverClose` took only `HTMLAttributes`, so `disabled` and `href` were type errors in `svelte-check`; they now accept both. `CollapsibleTrigger`, `AccordionTrigger`, `TabsTrigger`, `ToggleRoot`, `ToggleGroupItem`, and `TooltipTrigger` use the same type, so they accept the link attributes too. Runtime behavior is unchanged.
- `@kimak/ui-svelte`: the product parts that re-export these inherit the types.
