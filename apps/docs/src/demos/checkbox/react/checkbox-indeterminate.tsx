"use client";

import { useState } from "react";
import { Checkbox, Label } from "@kimak/ui-react";

const CHANNELS = ["Email", "SMS", "Push"];

export default function CheckboxIndeterminate() {
  const [selected, setSelected] = useState<string[]>(["Email"]);

  const all =
    selected.length === CHANNELS.length ? true : selected.length > 0 ? "indeterminate" : false;

  function select(channel: string, checked: boolean) {
    setSelected((current) =>
      checked ? [...current, channel] : current.filter((item) => item !== channel),
    );
  }

  return (
    <div className="grid gap-3">
      <Label>
        <Checkbox
          checked={all}
          onCheckedChange={(next) => setSelected(next === true ? CHANNELS : [])}
        />
        All channels
      </Label>
      {CHANNELS.map((channel) => (
        <Label key={channel} className="ps-6">
          <Checkbox
            name="channels"
            value={channel.toLowerCase()}
            checked={selected.includes(channel)}
            onCheckedChange={(next) => select(channel, next === true)}
          />
          {channel}
        </Label>
      ))}
    </div>
  );
}
