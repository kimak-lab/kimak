import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@kimak/ui-react";

export default function SelectSizes() {
  return (
    <>
      <Select>
        <SelectTrigger size="sm" aria-label="Small" className="w-40">
          <SelectValue placeholder="Small" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="apple">Apple</SelectItem>
          <SelectItem value="banana">Banana</SelectItem>
        </SelectContent>
      </Select>
      <Select>
        <SelectTrigger aria-label="Medium" className="w-40">
          <SelectValue placeholder="Medium" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="apple">Apple</SelectItem>
          <SelectItem value="banana">Banana</SelectItem>
        </SelectContent>
      </Select>
    </>
  );
}
