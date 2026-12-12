<script setup lang="ts">
import { computed, ref } from "vue";
import { Checkbox, Label, type CheckboxCheckedState } from "@kimak/ui-vue";

const CHANNELS = ["Email", "SMS", "Push"];

const selected = ref<string[]>(["Email"]);

const all = computed({
  get: () =>
    selected.value.length === CHANNELS.length
      ? true
      : selected.value.length > 0
        ? "indeterminate"
        : false,
  set: (next: CheckboxCheckedState) => {
    selected.value = next === true ? [...CHANNELS] : [];
  },
});

function select(channel: string, checked: boolean) {
  selected.value = checked
    ? [...selected.value, channel]
    : selected.value.filter((item) => item !== channel);
}
</script>

<template>
  <div class="grid gap-3">
    <Label>
      <Checkbox v-model:checked="all" />
      All channels
    </Label>
    <Label v-for="channel in CHANNELS" :key="channel" class="ps-6">
      <Checkbox
        name="channels"
        :value="channel.toLowerCase()"
        :checked="selected.includes(channel)"
        @update:checked="select(channel, $event === true)"
      />
      {{ channel }}
    </Label>
  </div>
</template>
