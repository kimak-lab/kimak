<script setup lang="ts">
import { ref } from "vue";
import { Field, FieldDescription, FieldError, FieldLabel, Textarea } from "@kimak/ui-vue";

const MAX = 160;

const bio = ref("");
</script>

<template>
  <Field :invalid="bio.length > MAX" class="max-w-sm">
    <FieldLabel>Bio</FieldLabel>
    <Textarea v-model="bio" placeholder="Tell us a little about yourself" />
    <FieldDescription>{{ bio.length }} of {{ MAX }} characters.</FieldDescription>
    <FieldError>Shorten your bio to {{ MAX }} characters or fewer.</FieldError>
  </Field>
</template>
