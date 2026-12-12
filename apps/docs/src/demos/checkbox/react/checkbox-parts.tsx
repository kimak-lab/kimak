import { CheckboxIndicator, CheckboxRoot } from "@kimak/ui-react";

const DIETS = ["Vegetarian", "Vegan", "Gluten-free"];

export default function CheckboxParts() {
  return (
    <>
      {DIETS.map((diet) => (
        <CheckboxRoot
          key={diet}
          name="diet"
          value={diet.toLowerCase()}
          className="h-8 w-auto gap-1.5 rounded-full px-3 text-sm font-medium text-foreground data-[state=checked]:text-primary-foreground"
        >
          <CheckboxIndicator />
          {diet}
        </CheckboxRoot>
      ))}
    </>
  );
}
