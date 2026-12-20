<script lang="ts">
  import { AvatarFallback, AvatarImage, AvatarRoot } from "../index.js";
</script>

<div>
  <AvatarRoot role="img" aria-label="Jane Doe">
    <AvatarFallback>JD</AvatarFallback>
  </AvatarRoot>
  <AvatarRoot>
    <AvatarImage src="https://example.test/jane.png" alt="" />
    <AvatarFallback aria-hidden="true">JD</AvatarFallback>
  </AvatarRoot>
  <p>Jane Doe</p>
</div>
