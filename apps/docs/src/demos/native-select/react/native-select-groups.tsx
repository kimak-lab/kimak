import { NativeSelect } from "@kimak/ui-react";

export default function NativeSelectGroups() {
  return (
    <NativeSelect aria-label="Department" defaultValue="design">
      <optgroup label="Engineering">
        <option value="frontend">Frontend</option>
        <option value="backend">Backend</option>
      </optgroup>
      <optgroup label="Product">
        <option value="design">Design</option>
        <option value="research">Research</option>
      </optgroup>
    </NativeSelect>
  );
}
