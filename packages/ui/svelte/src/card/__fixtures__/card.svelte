<script lang="ts">
  import {
    Card,
    CardAction,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
    type CardPartProps,
    type CardProps,
  } from "../index.js";

  let {
    titleProps = {},
    contentProps = {},
    ...props
  }: Omit<CardProps, "children"> & {
    titleProps?: Omit<CardPartProps, "children">;
    contentProps?: Omit<CardPartProps, "children">;
  } = $props();
</script>

<Card data-testid="root" {...props}>
  <CardHeader data-testid="header">
    <CardTitle data-testid="title" {...titleProps}>Team</CardTitle>
    <CardDescription data-testid="description">Invite people.</CardDescription>
    <CardAction data-testid="action">
      <button type="button">Invite</button>
    </CardAction>
  </CardHeader>
  <CardContent data-testid="content" {...contentProps}>Three members</CardContent>
  <CardFooter data-testid="footer">Updated today</CardFooter>
</Card>
