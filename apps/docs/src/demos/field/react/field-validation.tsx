"use client";

import { useState } from "react";
import { Field, FieldError, FieldLabel, Input } from "@kimak/ui-react";

const EMAIL = /^\S+@\S+\.\S+$/;

export default function FieldValidation() {
  const [email, setEmail] = useState("");
  const [touched, setTouched] = useState(false);
  const invalid = touched && !EMAIL.test(email);

  return (
    <Field invalid={invalid} required className="max-w-sm">
      <FieldLabel>Email</FieldLabel>
      <Input
        type="email"
        autoComplete="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        onBlur={() => setTouched(true)}
      />
      <FieldError>Enter an email address like name@example.com.</FieldError>
    </Field>
  );
}
