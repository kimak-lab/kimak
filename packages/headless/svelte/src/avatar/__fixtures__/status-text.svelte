<script lang="ts">
  import { useAvatar } from "../index.js";

  const getAvatar = useAvatar();
</script>

<output>{getAvatar().status}</output>
