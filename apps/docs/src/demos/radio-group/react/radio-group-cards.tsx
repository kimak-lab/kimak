import { Label, RadioGroup, RadioGroupItem } from "@kimak/ui-react";

const plans = [
  { value: "starter", title: "Starter", description: "For side projects. $9 a month." },
  { value: "pro", title: "Pro", description: "For small teams. $29 a month." },
  { value: "scale", title: "Scale", description: "For larger teams. $99 a month." },
];

export default function RadioGroupCards() {
  return (
    <RadioGroup aria-label="Plan" name="plan" defaultValue="pro" className="w-full max-w-sm">
      {plans.map((plan) => (
        <Label
          key={plan.value}
          className="items-start gap-3 rounded-lg border border-border p-4 has-data-[state=checked]:border-primary has-data-[state=checked]:bg-accent"
        >
          <RadioGroupItem value={plan.value} />
          <div className="grid gap-1">
            <span>{plan.title}</span>
            <span className="font-normal leading-snug text-muted-foreground">
              {plan.description}
            </span>
          </div>
        </Label>
      ))}
    </RadioGroup>
  );
}
