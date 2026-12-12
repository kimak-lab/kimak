<script lang="ts">
  import { Alert, AlertDescription, AlertIcon, AlertTitle } from "../index.js";
</script>

<div>
  <Alert>
    <AlertIcon><svg></svg></AlertIcon>
    <AlertTitle>Heads up</AlertTitle>
    <AlertDescription>You can add people later.</AlertDescription>
  </Alert>
  <Alert variant="destructive" role="alert">
    <AlertTitle>Payment failed</AlertTitle>
    <AlertDescription>
      Check your card details. <a href="/billing">Open billing</a>
    </AlertDescription>
  </Alert>
  <Alert role="status">Changes saved.</Alert>
</div>
