<script lang="ts">
  import {
    buttonAttrs,
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
  } from "@kimak/ui-svelte";

  let open = $state(false);

  const links = [
    { href: "#home", label: "Home" },
    { href: "#projects", label: "Projects" },
    { href: "#team", label: "Team" },
    { href: "#settings", label: "Settings" },
  ];
</script>

<Sheet bind:open>
  <SheetTrigger {...buttonAttrs({ variant: "outline" })}>Menu</SheetTrigger>
  <SheetContent side="left">
    <SheetHeader>
      <SheetTitle>Menu</SheetTitle>
      <SheetDescription>Go to another page.</SheetDescription>
    </SheetHeader>
    <nav aria-label="Main" class="grid gap-1 px-4">
      {#each links as link (link.href)}
        <a
          href={link.href}
          {...buttonAttrs({ variant: "ghost" })}
          class="justify-start"
          onclick={() => (open = false)}
        >
          {link.label}
        </a>
      {/each}
    </nav>
  </SheetContent>
</Sheet>
