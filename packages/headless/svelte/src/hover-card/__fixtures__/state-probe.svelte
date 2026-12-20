<script lang="ts">
  import { useHoverCard } from "../index.js";

  const getHoverCard = useHoverCard();
</script>

<span data-testid="state">{getHoverCard().open ? "open" : "closed"}</span>
