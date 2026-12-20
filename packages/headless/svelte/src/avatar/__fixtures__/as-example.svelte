<script lang="ts">
  import { AvatarFallback, AvatarImage, AvatarRoot } from "../index.js";
</script>

<AvatarRoot as="div" data-testid="root">
  <AvatarImage
    src="https://example.test/jane.png"
    alt="Jane Doe"
    as="img"
    data-extra=""
    data-testid="image"
  />
  <AvatarFallback as="b" data-testid="fallback">JD</AvatarFallback>
</AvatarRoot>
