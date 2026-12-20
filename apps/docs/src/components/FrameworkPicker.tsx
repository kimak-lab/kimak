import { useSyncExternalStore } from "react";
import { ChevronsUpDown } from "lucide-react";
import { IconBrandReact, IconBrandSvelte, IconBrandVue } from "@tabler/icons-react";
import {
  buttonAttrs,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@kimak/ui-react";
import {
  FRAMEWORKS,
  frameworkLabels,
  getFramework,
  getServerFramework,
  isFramework,
  setFramework,
  subscribeFramework,
  type Framework,
} from "../lib/framework";

/** Brand marks; color is docs chrome, not component look. */
function FrameworkMark({ framework }: { framework: Framework }) {
  switch (framework) {
    case "react":
      return (
        <IconBrandReact
          className="size-4.5! text-[#087ea4] dark:text-[#58c4dc]"
          aria-hidden="true"
        />
      );
    case "vue":
      return <IconBrandVue className="size-4.5! text-[#41b883]" aria-hidden="true" />;
    case "svelte":
      return <IconBrandSvelte className="size-4.5! text-[#ff3e00]" aria-hidden="true" />;
    default: {
      const exhaustive: never = framework;
      return exhaustive;
    }
  }
}

/** The framework menu at the top of the sidebar: a Kimak Dropdown Menu with radio items. */
export function FrameworkPicker() {
  const current = useSyncExternalStore(subscribeFramework, getFramework, getServerFramework);

  return (
    <div className="flex flex-col gap-2">
      <span className="text-[0.8rem] text-muted-foreground" aria-hidden="true">
        Select your framework
      </span>
      <DropdownMenu align="start">
        <DropdownMenuTrigger
          {...buttonAttrs({ variant: "outline", size: "md" })}
          className="h-11 w-full justify-start gap-2.5 rounded-[0.8rem] px-3 text-[0.95rem]"
          aria-label={`Framework: ${frameworkLabels[current]}`}
        >
          {/* Every option is rendered; `html[data-framework]` CSS shows the active one before hydrate. */}
          {FRAMEWORKS.map((framework) => (
            <span key={framework} data-fw={framework} className="inline-flex items-center gap-2.5">
              <FrameworkMark framework={framework} />
              {frameworkLabels[framework]}
            </span>
          ))}
          <ChevronsUpDown className="ml-auto text-muted-foreground" aria-hidden="true" />
        </DropdownMenuTrigger>
        <DropdownMenuContent aria-label="Framework" className="w-(--kimak-anchor-width)">
          <DropdownMenuRadioGroup
            value={current}
            onValueChange={(value) => {
              if (isFramework(value)) setFramework(value);
            }}
          >
            {FRAMEWORKS.map((framework) => (
              <DropdownMenuRadioItem key={framework} value={framework}>
                <FrameworkMark framework={framework} />
                {frameworkLabels[framework]}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
