<script lang="ts">
  import {
    buttonAttrs,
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
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
  } from "@kimak/ui-svelte";

  const roles = [
    { value: "viewer", label: "Viewer" },
    { value: "editor", label: "Editor" },
    { value: "admin", label: "Admin" },
  ];
</script>

<Dialog>
  <DialogTrigger {...buttonAttrs({ variant: "outline" })}>Invite a member</DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Invite a member</DialogTitle>
      <DialogDescription>Choose what the new member can do.</DialogDescription>
    </DialogHeader>
    <Field>
      <FieldLabel>Role</FieldLabel>
      <Select defaultValue="editor" items={roles}>
        <SelectTrigger>
          <SelectValue placeholder="Select a role" />
        </SelectTrigger>
        <SelectContent>
          {#each roles as role (role.value)}
            <SelectItem value={role.value}>{role.label}</SelectItem>
          {/each}
        </SelectContent>
      </Select>
    </Field>
    <DialogFooter>
      <DialogClose {...buttonAttrs({ variant: "outline" })}>Cancel</DialogClose>
      <DialogClose {...buttonAttrs()}>Invite</DialogClose>
    </DialogFooter>
  </DialogContent>
</Dialog>
