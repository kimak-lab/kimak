import { Field, FieldContent, FieldDescription, FieldLabel, Switch } from "@kimak/ui-react";

export default function SwitchSettings() {
  return (
    <div className="grid w-full max-w-sm gap-5">
      <Field orientation="horizontal">
        <FieldContent>
          <FieldLabel>Marketing emails</FieldLabel>
          <FieldDescription>News and offers, at most once a week.</FieldDescription>
        </FieldContent>
        <Switch name="marketing" />
      </Field>
      <Field orientation="horizontal">
        <FieldContent>
          <FieldLabel>Security alerts</FieldLabel>
          <FieldDescription>Get an email when someone signs in to your account.</FieldDescription>
        </FieldContent>
        <Switch name="security" defaultChecked />
      </Field>
      <Field orientation="horizontal">
        <FieldContent>
          <FieldLabel>Public profile</FieldLabel>
          <FieldDescription>Anyone with the link can see your profile.</FieldDescription>
        </FieldContent>
        <Switch name="profile" />
      </Field>
    </div>
  );
}
