"use client";

import { useState } from "react";
import { Slider } from "@kimak/ui-react";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

function formatPrice(value: number) {
  return currency.format(value);
}

export default function SliderValueText() {
  const [value, setValue] = useState([300]);

  return (
    <div className="grid w-full max-w-sm gap-3">
      <p className="text-sm font-medium">Budget: {formatPrice(value[0] ?? 0)}</p>
      <Slider
        aria-label="Budget"
        min={0}
        max={1000}
        step={50}
        value={value}
        onValueChange={setValue}
        getAriaValueText={formatPrice}
      />
    </div>
  );
}
