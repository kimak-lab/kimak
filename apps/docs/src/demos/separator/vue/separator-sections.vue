<script setup lang="ts">
import { Separator } from "@kimak/ui-vue";
</script>

<template>
  <div class="w-full max-w-sm space-y-4 text-sm">
    <div>
      <p class="font-medium">Profile</p>
      <p class="text-muted-foreground">Your name, photo, and bio.</p>
    </div>
    <Separator :decorative="false" />
    <div>
      <p class="font-medium">Notifications</p>
      <p class="text-muted-foreground">Email and push alerts.</p>
    </div>
  </div>
</template>
