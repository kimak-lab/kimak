<script setup lang="ts">
import { ref } from "vue";
import { Avatar, AvatarFallback, AvatarImage, Button } from "@kimak/ui-vue";

const photo =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'%3E%3Crect width='40' height='40' fill='slateblue'/%3E%3Ccircle cx='20' cy='16' r='7' fill='white' opacity='.85'/%3E%3Cellipse cx='20' cy='38' rx='13' ry='11' fill='white' opacity='.85'/%3E%3C/svg%3E";

const src = ref<string>();
const status = ref("idle");
</script>

<template>
  <Avatar @status-change="status = $event">
    <AvatarImage :src="src" alt="Jane Doe" />
    <AvatarFallback>JD</AvatarFallback>
  </Avatar>
  <span class="w-28 text-sm">Status: {{ status }}</span>
  <Button variant="outline" size="sm" @click="src = photo">Picture</Button>
  <Button variant="outline" size="sm" @click="src = '/missing-photo.png'">Broken URL</Button>
  <Button variant="outline" size="sm" @click="src = undefined">No source</Button>
</template>
