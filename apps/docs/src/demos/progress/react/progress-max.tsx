"use client";

import { useState } from "react";
import { Button, Progress } from "@kimak/ui-react";

const STEPS = 8;

export default function ProgressMax() {
  const [step, setStep] = useState(3);

  return (
    <>
      <Progress
        value={step}
        max={STEPS}
        aria-label="Checkout"
        aria-valuetext={`Step ${step} of ${STEPS}`}
        className="w-60"
      />
      <span className="w-20 text-sm">
        Step {step} of {STEPS}
      </span>
      <Button variant="outline" size="sm" disabled={step === 0} onClick={() => setStep(step - 1)}>
        Back
      </Button>
      <Button
        variant="outline"
        size="sm"
        disabled={step === STEPS}
        onClick={() => setStep(step + 1)}
      >
        Next
      </Button>
    </>
  );
}
