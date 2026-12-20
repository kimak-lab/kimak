<script setup lang="ts">
import { ref, watchEffect } from "vue";
import { Avatar, AvatarFallback, AvatarImage, Button } from "@kimak/ui-vue";

const photo =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'%3E%3Crect width='40' height='40' fill='slateblue'/%3E%3Ccircle cx='20' cy='16' r='7' fill='white' opacity='.85'/%3E%3Cellipse cx='20' cy='38' rx='13' ry='11' fill='white' opacity='.85'/%3E%3C/svg%3E";

const run = ref(0);
const src = ref<string>();

// Stands in for a slow request: the picture URL arrives after one second.
watchEffect((onCleanup) => {
  if (src.value) return;
  const timer = setTimeout(() => (src.value = photo), 1000);
  onCleanup(() => clearTimeout(timer));
});

// A new key mounts the avatars again, which starts the delay again.
function replay() {
  src.value = undefined;
  run.value++;
}
</script>

<template>
  <div class="flex items-center gap-2 text-sm">
    <Avatar :key="run">
      <AvatarImage :src="src" alt="Jane Doe" />
      <AvatarFallback>JD</AvatarFallback>
    </Avatar>
    No delay
  </div>
  <div class="flex items-center gap-2 text-sm">
    <Avatar :key="run">
      <AvatarImage :src="src" alt="Jane Doe" />
      <AvatarFallback :delay-ms="1500">JD</AvatarFallback>
    </Avatar>
    delayMs 1500
  </div>
  <Button variant="outline" size="sm" @click="replay">Replay</Button>
</template>
