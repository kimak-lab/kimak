<script lang="ts">
  import { useHoverCard } from "../index.js";

  const getHoverCard = useHoverCard();
</script>

<span data-testid="status">{getHoverCard().open ? "open" : "closed"}</span>
