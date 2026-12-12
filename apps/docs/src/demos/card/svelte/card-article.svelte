<script lang="ts">
  import { Card, CardDescription, CardHeader, CardTitle } from "@kimak/ui-svelte";

  const posts = [
    { slug: "release-notes", title: "Release notes", summary: "What changed in version 2.0." },
    { slug: "migration", title: "Migration guide", summary: "Move from version 1 in ten minutes." },
  ];
</script>

<ul class="grid w-full gap-4 sm:grid-cols-2">
  {#each posts as post (post.slug)}
    <li>
      <Card as="article">
        <CardHeader>
          <CardTitle as="h4">
            <a href="#{post.slug}" class="hover:underline">{post.title}</a>
          </CardTitle>
          <CardDescription>{post.summary}</CardDescription>
        </CardHeader>
      </Card>
    </li>
  {/each}
</ul>
