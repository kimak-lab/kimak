"use client";

import { useState } from "react";
import { Button } from "@kimak/ui-react";

export default function ButtonLoading() {
  const [saving, setSaving] = useState(false);

  function save() {
    setSaving(true);
    window.setTimeout(() => setSaving(false), 1200);
  }

  return (
    <>
      <Button loading>Saving</Button>
      <Button loading={saving} onPress={save}>
        Save
      </Button>
    </>
  );
}
