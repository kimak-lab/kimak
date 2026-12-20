<script lang="ts">
  import {
    Button,
    buttonAttrs,
    Sheet,
    SheetClose,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
  } from "@kimak/ui-svelte";

  let open = $state(false);
  let items = $state(0);

  function add() {
    items += 1;
    open = true;
  }
</script>

<Button variant="outline" onPress={add}>Add to cart</Button>
<Sheet bind:open>
  <SheetContent>
    <SheetHeader>
      <SheetTitle>Your cart</SheetTitle>
      <SheetDescription>Review your items, then check out.</SheetDescription>
    </SheetHeader>
    <SheetFooter>
      <SheetClose {...buttonAttrs()}>Check out</SheetClose>
      <SheetClose {...buttonAttrs({ variant: "outline" })}>Keep shopping</SheetClose>
    </SheetFooter>
  </SheetContent>
</Sheet>
<p class="text-sm text-muted-foreground">
  The cart holds {items}
  {items === 1 ? "item" : "items"}. The sheet is {open ? "open" : "closed"}.
</p>
