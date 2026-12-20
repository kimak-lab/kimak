"use client";

import { useState } from "react";
import {
  Button,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@kimak/ui-react";

const fruits = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "blueberry", label: "Blueberry" },
];

export default function SelectControlled() {
  const [fruit, setFruit] = useState("apple");

  return (
    <>
      <Select value={fruit} onValueChange={setFruit} items={fruits}>
        <SelectTrigger aria-label="Fruit" className="w-48">
          <SelectValue placeholder="Pick a fruit" />
        </SelectTrigger>
        <SelectContent>
          {fruits.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button variant="outline" onPress={() => setFruit("blueberry")}>
        Set to Blueberry
      </Button>
      <Button variant="ghost" onPress={() => setFruit("")}>
        Clear
      </Button>
      <p className="text-sm text-muted-foreground">Value: {JSON.stringify(fruit)}</p>
    </>
  );
}
