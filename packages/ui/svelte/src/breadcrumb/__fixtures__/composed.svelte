<script lang="ts">
  import { BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage } from "../index.js";

  // Stands in for a router's link action: attachments travel through the spread.
  const router = (node: Element) => node.setAttribute("data-router", "");
</script>

<BreadcrumbList>
  <BreadcrumbItem>
    <BreadcrumbLink href="/docs" {@attach router}>Docs</BreadcrumbLink>
  </BreadcrumbItem>
  <BreadcrumbItem>
    <BreadcrumbPage as="a" href="/docs/breadcrumb">Breadcrumb</BreadcrumbPage>
  </BreadcrumbItem>
</BreadcrumbList>
