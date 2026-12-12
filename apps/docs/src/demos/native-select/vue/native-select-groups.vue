<script setup lang="ts">
import { ref } from "vue";
import { NativeSelect } from "@kimak/ui-vue";

const department = ref("design");
</script>

<template>
  <NativeSelect v-model="department" aria-label="Department">
    <optgroup label="Engineering">
      <option value="frontend">Frontend</option>
      <option value="backend">Backend</option>
    </optgroup>
    <optgroup label="Product">
      <option value="design">Design</option>
      <option value="research">Research</option>
    </optgroup>
  </NativeSelect>
</template>
