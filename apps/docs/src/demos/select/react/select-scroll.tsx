import {
  Field,
  FieldLabel,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@kimak/ui-react";

const years = Array.from({ length: 80 }, (_, index) => String(2025 - index));

export default function SelectScroll() {
  return (
    <Field className="w-40">
      <FieldLabel>Year of birth</FieldLabel>
      <Select defaultValue="1990">
        <SelectTrigger>
          <SelectValue placeholder="Select a year" />
        </SelectTrigger>
        <SelectContent>
          {years.map((year) => (
            <SelectItem key={year} value={year}>
              {year}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  );
}
