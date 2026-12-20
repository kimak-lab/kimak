<script lang="ts">
  import type { Toaster as ToasterStore } from "@kimak/core";
  import {
    DialogContent,
    DialogOverlay,
    DialogPortal,
    DialogRoot,
    DialogTitle,
    DialogTrigger,
  } from "../../dialog/index.js";
  import { Toaster } from "../index.js";

  let { toaster }: { toaster: ToasterStore } = $props();
</script>

<div data-testid="page">
  <DialogRoot>
    <DialogTrigger>Edit profile</DialogTrigger>
    <DialogPortal>
      <DialogOverlay />
      <DialogContent>
        <DialogTitle>Profile</DialogTitle>
        <input aria-label="Name" />
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</div>
<Toaster {toaster} />
