<script lang="ts">
  import { Dialog, DialogContent, DialogTrigger } from "../index.js";
</script>

<Dialog modal={false}>
  <DialogTrigger>Edit profile</DialogTrigger>
  <DialogContent aria-label="Profile" />
</Dialog>
<button type="button">Outside</button>
