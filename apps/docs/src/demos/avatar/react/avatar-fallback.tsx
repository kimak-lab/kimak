import { Avatar, AvatarFallback, AvatarImage } from "@kimak/ui-react";

export default function AvatarFallbackExample() {
  return (
    <Avatar role="img" aria-label="Jane Doe">
      <AvatarImage src="/missing-photo.png" alt="Jane Doe" />
      <AvatarFallback>JD</AvatarFallback>
    </Avatar>
  );
}
