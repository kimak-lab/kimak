import {
  Field,
  FieldLabel,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@kimak/ui-react";

const countries = [
  { value: "id", label: "Indonesia" },
  { value: "jp", label: "Japan" },
  { value: "nl", label: "Netherlands" },
];

export default function SelectItems() {
  return (
    <>
      <Field className="w-48">
        <FieldLabel>With items</FieldLabel>
        <Select defaultValue="nl" items={countries}>
          <SelectTrigger>
            <SelectValue placeholder="Pick a country" />
          </SelectTrigger>
          <SelectContent>
            {countries.map((country) => (
              <SelectItem key={country.value} value={country.value}>
                {country.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      <Field className="w-48">
        <FieldLabel>Without items</FieldLabel>
        <Select defaultValue="nl">
          <SelectTrigger>
            <SelectValue placeholder="Pick a country" />
          </SelectTrigger>
          <SelectContent>
            {countries.map((country) => (
              <SelectItem key={country.value} value={country.value}>
                {country.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
    </>
  );
}
