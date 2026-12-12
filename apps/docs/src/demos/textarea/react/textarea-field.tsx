"use client";

import { useState } from "react";
import { Field, FieldDescription, FieldError, FieldLabel, Textarea } from "@kimak/ui-react";

const MAX = 160;

export default function TextareaField() {
  const [bio, setBio] = useState("");

  return (
    <Field invalid={bio.length > MAX} className="max-w-sm">
      <FieldLabel>Bio</FieldLabel>
      <Textarea
        placeholder="Tell us a little about yourself"
        value={bio}
        onChange={(event) => setBio(event.target.value)}
      />
      <FieldDescription>
        {bio.length} of {MAX} characters.
      </FieldDescription>
      <FieldError>Shorten your bio to {MAX} characters or fewer.</FieldError>
    </Field>
  );
}
