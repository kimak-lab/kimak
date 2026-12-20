<script lang="ts">
  import { AvatarImage, AvatarRoot } from "../index.js";
  import StatusText from "./status-text.svelte";
</script>

<AvatarRoot>
  <AvatarImage src="https://example.test/jane.png" alt="Jane Doe" data-testid="image" />
  <StatusText />
</AvatarRoot>
