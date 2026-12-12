import { Textarea } from "@kimak/ui-react";

const NOTES = `Agenda for Monday:
- Review the release checklist
- Assign the open bugs
- Pick a date for the retro

Add a line and the textarea grows.`;

export default function TextareaGrow() {
  return <Textarea defaultValue={NOTES} aria-label="Notes" className="max-h-48 max-w-sm" />;
}
