<script setup lang="ts">
import { computed, ref } from "vue";
import {
  getPaginationRange,
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@kimak/ui-vue";

const pageCount = 20;
const page = ref(1);
const items = computed(() => getPaginationRange({ page: page.value, pageCount }));

// Real URLs keep the links working without JavaScript; the handler pages in place.
function goTo(event: MouseEvent, target: number) {
  event.preventDefault();
  page.value = target;
}
</script>

<template>
  <Pagination>
    <PaginationContent>
      <PaginationItem>
        <PaginationPrevious
          :href="`?page=${page - 1}`"
          :disabled="page === 1"
          @click="goTo($event, page - 1)"
        />
      </PaginationItem>
      <PaginationItem v-for="item in items" :key="item">
        <PaginationLink
          v-if="typeof item === 'number'"
          :href="`?page=${item}`"
          :active="item === page"
          @click="goTo($event, item)"
        >
          {{ item }}
        </PaginationLink>
        <PaginationEllipsis v-else />
      </PaginationItem>
      <PaginationItem>
        <PaginationNext
          :href="`?page=${page + 1}`"
          :disabled="page === pageCount"
          @click="goTo($event, page + 1)"
        />
      </PaginationItem>
    </PaginationContent>
  </Pagination>
</template>
