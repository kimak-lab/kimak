<script setup lang="ts">
import { Card, CardDescription, CardHeader, CardTitle } from "@kimak/ui-vue";

const posts = [
  { slug: "release-notes", title: "Release notes", summary: "What changed in version 2.0." },
  { slug: "migration", title: "Migration guide", summary: "Move from version 1 in ten minutes." },
];
</script>

<template>
  <ul class="grid w-full gap-4 sm:grid-cols-2">
    <li v-for="post in posts" :key="post.slug">
      <Card as="article">
        <CardHeader>
          <CardTitle as="h4">
            <a :href="`#${post.slug}`" class="hover:underline">{{ post.title }}</a>
          </CardTitle>
          <CardDescription>{{ post.summary }}</CardDescription>
        </CardHeader>
      </Card>
    </li>
  </ul>
</template>
