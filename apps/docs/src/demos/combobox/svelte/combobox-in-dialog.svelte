<script lang="ts">
  import {
    buttonAttrs,
    Combobox,
    ComboboxContent,
    ComboboxEmpty,
    ComboboxInput,
    ComboboxItem,
    ComboboxList,
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    Field,
    FieldLabel,
  } from "@kimak/ui-svelte";

  const people = [
    { value: "ada", label: "Ada Lovelace" },
    { value: "alan", label: "Alan Turing" },
    { value: "grace", label: "Grace Hopper" },
    { value: "linus", label: "Linus Torvalds" },
    { value: "margaret", label: "Margaret Hamilton" },
  ];
</script>

<Dialog>
  <DialogTrigger {...buttonAttrs({ variant: "outline" })}>Assign a task</DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Assign a task</DialogTitle>
      <DialogDescription>Choose who works on it.</DialogDescription>
    </DialogHeader>
    <Field>
      <FieldLabel>Assignee</FieldLabel>
      <Combobox items={people}>
        <ComboboxInput placeholder="Search a person…" />
        <ComboboxContent>
          <ComboboxEmpty>No person found.</ComboboxEmpty>
          <ComboboxList>
            {#snippet item(person)}
              <ComboboxItem value={person.value}>{person.label}</ComboboxItem>
            {/snippet}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </Field>
    <DialogFooter>
      <DialogClose {...buttonAttrs({ variant: "outline" })}>Cancel</DialogClose>
      <DialogClose {...buttonAttrs()}>Assign</DialogClose>
    </DialogFooter>
  </DialogContent>
</Dialog>
