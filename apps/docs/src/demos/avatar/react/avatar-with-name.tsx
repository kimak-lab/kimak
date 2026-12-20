import { Avatar, AvatarFallback, AvatarImage } from "@kimak/ui-react";

const photo =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'%3E%3Crect width='40' height='40' fill='slateblue'/%3E%3Ccircle cx='20' cy='16' r='7' fill='white' opacity='.85'/%3E%3Cellipse cx='20' cy='38' rx='13' ry='11' fill='white' opacity='.85'/%3E%3C/svg%3E";

export default function AvatarWithName() {
  return (
    <>
      <Avatar size="lg">
        <AvatarImage src={photo} alt="" />
        <AvatarFallback aria-hidden="true">JD</AvatarFallback>
      </Avatar>
      <div className="grid text-sm">
        <span className="font-medium">Jane Doe</span>
        <span className="text-muted-foreground">jane@example.com</span>
      </div>
    </>
  );
}
