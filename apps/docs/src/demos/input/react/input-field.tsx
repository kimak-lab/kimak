"use client";

import { useState } from "react";
import { Field, FieldDescription, FieldError, FieldLabel, Input } from "@kimak/ui-react";

export default function InputField() {
  const [username, setUsername] = useState("");
  const invalid = !/^[a-z0-9_]*$/.test(username);

  return (
    <Field invalid={invalid} className="max-w-sm">
      <FieldLabel>Username</FieldLabel>
      <Input
        autoComplete="username"
        value={username}
        onChange={(event) => setUsername(event.target.value)}
      />
      <FieldDescription>Lowercase letters, numbers, and underscores.</FieldDescription>
      <FieldError>Remove spaces, capitals, and symbols other than underscores.</FieldError>
    </Field>
  );
}
