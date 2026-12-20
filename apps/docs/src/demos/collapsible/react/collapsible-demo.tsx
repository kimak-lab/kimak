import { buttonAttrs, Collapsible, CollapsibleContent, CollapsibleTrigger } from "@kimak/ui-react";

export default function CollapsibleDemo() {
  return (
    <Collapsible className="w-full max-w-sm">
      <div className="flex items-center justify-between gap-4 pb-2">
        <p className="text-sm font-medium">Starred repositories</p>
        <CollapsibleTrigger {...buttonAttrs({ variant: "outline", size: "sm" })}>
          More repositories
        </CollapsibleTrigger>
      </div>
      <div className="rounded-md border px-4 py-2 font-mono text-sm">kimak/core</div>
      <CollapsibleContent>
        <div className="flex flex-col gap-2 pt-2">
          <div className="rounded-md border px-4 py-2 font-mono text-sm">kimak/spec</div>
          <div className="rounded-md border px-4 py-2 font-mono text-sm">kimak/tailwind</div>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
