<script lang="ts">
  import { useSlider } from "../index.js";

  const getSlider = useSlider();
</script>

<output>{getSlider().value.join(",")}</output>
