import { Avatar, AvatarFallback, AvatarImage } from "@kimak/ui-react";

const photo = (color: string) =>
  `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'%3E%3Crect width='40' height='40' fill='${color}'/%3E%3Ccircle cx='20' cy='16' r='7' fill='white' opacity='.85'/%3E%3Cellipse cx='20' cy='38' rx='13' ry='11' fill='white' opacity='.85'/%3E%3C/svg%3E`;

const people = [
  { name: "Jane Doe", initials: "JD", color: "slateblue" },
  { name: "Sam Lee", initials: "SL", color: "teal" },
  { name: "Ana Ruiz", initials: "AR", color: "chocolate" },
];

export default function AvatarGroup() {
  return (
    <div role="group" aria-label="Team" className="flex">
      {people.map((person) => (
        <Avatar key={person.name} size="lg" className="-ms-2 ring-2 ring-background first:ms-0">
          <AvatarImage src={photo(person.color)} alt={person.name} />
          <AvatarFallback>{person.initials}</AvatarFallback>
        </Avatar>
      ))}
      <Avatar
        size="lg"
        role="img"
        aria-label="3 more people"
        className="-ms-2 ring-2 ring-background"
      >
        <AvatarFallback>+3</AvatarFallback>
      </Avatar>
    </div>
  );
}
