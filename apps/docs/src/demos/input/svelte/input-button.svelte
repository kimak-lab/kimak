<script lang="ts">
  import { Button, ButtonGroup, Input } from "@kimak/ui-svelte";
</script>

<ButtonGroup aria-label="Newsletter" class="max-w-sm">
  <Input type="email" placeholder="Email" aria-label="Email" />
  <Button variant="outline">Subscribe</Button>
</ButtonGroup>
