<script lang="ts">
  import {
    buttonAttrs,
    Sheet,
    SheetClose,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
  } from "@kimak/ui-svelte";

  const releases = Array.from({ length: 20 }, (_, index) => `1.${20 - index}.0`);
</script>

<Sheet>
  <SheetTrigger {...buttonAttrs({ variant: "outline" })}>Release notes</SheetTrigger>
  <SheetContent>
    <SheetHeader>
      <SheetTitle>Release notes</SheetTitle>
      <SheetDescription>The header and the footer stay in view while you scroll.</SheetDescription>
    </SheetHeader>
    <!-- A scrolling region must take focus so the keyboard can scroll it. -->
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <div
      role="region"
      aria-label="Release notes"
      tabindex="0"
      class="mx-4 min-h-0 flex-1 overflow-y-auto rounded-md px-2 text-sm"
    >
      {#each releases as release (release)}
        <section class="mb-4">
          <h3 class="font-medium">{release}</h3>
          <p class="text-muted-foreground">Fixes and small improvements.</p>
        </section>
      {/each}
    </div>
    <SheetFooter>
      <SheetClose {...buttonAttrs()}>Got it</SheetClose>
    </SheetFooter>
  </SheetContent>
</Sheet>
