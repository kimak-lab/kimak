import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  buttonAttrs,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@kimak/ui-react";

export default function BreadcrumbCollapsed() {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="/">Home</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <Popover>
            <PopoverTrigger
              {...buttonAttrs({ variant: "ghost", size: "icon-xs" })}
              aria-label="Show hidden pages"
            >
              <BreadcrumbEllipsis />
            </PopoverTrigger>
            <PopoverContent className="w-44 p-1">
              <ul className="flex flex-col text-sm">
                <li>
                  <a href="/docs" className="block rounded-sm px-2 py-1.5 hover:bg-accent">
                    Documentation
                  </a>
                </li>
                <li>
                  <a
                    href="/docs/components"
                    className="block rounded-sm px-2 py-1.5 hover:bg-accent"
                  >
                    Components
                  </a>
                </li>
              </ul>
            </PopoverContent>
          </Popover>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href="/docs/components/navigation">Navigation</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Breadcrumb</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}
