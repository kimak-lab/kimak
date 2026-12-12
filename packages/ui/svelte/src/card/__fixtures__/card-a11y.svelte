<script lang="ts">
  import {
    Card,
    CardAction,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
  } from "../index.js";
</script>

<main>
  <h1>Settings</h1>
  <Card>
    <CardHeader>
      <CardTitle as="h2">Team</CardTitle>
      <CardDescription>Invite people.</CardDescription>
      <CardAction>
        <button type="button">Invite</button>
      </CardAction>
    </CardHeader>
    <CardContent>Three members</CardContent>
    <CardFooter>Updated today</CardFooter>
  </Card>
</main>
